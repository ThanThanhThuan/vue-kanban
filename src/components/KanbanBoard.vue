<template>
  <div class="kanban-board">
    <div class="board-header">
      <div class="header-content">
        <div class="header-text">
          <h1>✨ Kanban Board</h1>
          <p class="text-secondary">Organize your tasks with style</p>
        </div>
        <button class="btn-primary save-btn" @click="handleSaveStatus">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          Save Status
        </button>
      </div>
    </div>
    
    <div class="board-container">
      <KanbanColumn
        v-for="column in columns"
        :key="column.id"
        :column="column"
        :cards="getCardsForColumn(column.id)"
        @add-card="addCard"
        @update-card="updateCard"
        @delete-card="deleteCard"
        @delete-column="deleteColumn"
        @drop="handleDrop"
      />
      
      <AddColumn @add-column="addColumn" />
    </div>

    <!-- Toast Notification -->
    <div class="toast-notification" :class="{ 'show': showToast, 'error': isToastError }">
      <div class="toast-content">
        <span class="toast-icon">{{ isToastError ? '❌' : '✅' }}</span>
        <span class="toast-message">{{ toastMessage }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import KanbanColumn from './KanbanColumn.vue';
import AddColumn from './AddColumn.vue';
import { DATABASE_COLUMNS, DATABASE_CARDS, INITIAL_NEXT_COLUMN_ID, INITIAL_NEXT_CARD_ID, DEFAULT_COLUMN_IDS, DEFAULT_CARD_IDS } from '../services/initial.js';
import { 
  createColumn, updateColumn, deleteColumn, fetchColumns,
  createCard, updateCard, deleteCard, fetchCards 
} from '../services/api.js';

export default {
  name: 'KanbanBoard',
  components: {
    KanbanColumn,
    AddColumn
  },
  setup() {
    const columns = ref([]);
    const cards = ref([]);
    const nextColumnId = ref(INITIAL_NEXT_COLUMN_ID);
    const nextCardId = ref(INITIAL_NEXT_CARD_ID);

    // Load data from localStorage or initialize with database + defaults
    const loadData = async () => {
      const savedColumns = localStorage.getItem('kanban-columns');
      const savedCards = localStorage.getItem('kanban-cards');
      const savedNextColumnId = localStorage.getItem('kanban-next-column-id');
      const savedNextCardId = localStorage.getItem('kanban-next-card-id');

      if (savedColumns) {
        columns.value = JSON.parse(savedColumns);
      } else {
        // Load from database + defaults if no localStorage data
        columns.value = await DATABASE_COLUMNS();
      }

      if (savedCards) {
        cards.value = JSON.parse(savedCards);
      } else {
        // Load from database + defaults if no localStorage data
        cards.value = await DATABASE_CARDS();
      }

      if (savedNextColumnId) nextColumnId.value = parseInt(savedNextColumnId);
      if (savedNextCardId) nextCardId.value = parseInt(savedNextCardId);
    };

    // Save data to localStorage
    const saveData = () => {
      localStorage.setItem('kanban-columns', JSON.stringify(columns.value));
      localStorage.setItem('kanban-cards', JSON.stringify(cards.value));
      localStorage.setItem('kanban-next-column-id', nextColumnId.value.toString());
      localStorage.setItem('kanban-next-card-id', nextCardId.value.toString());
    };

    // Watch for changes and auto-save
    watch([columns, cards], saveData, { deep: true });

    // Get cards for a specific column
    const getCardsForColumn = (columnId) => {
      return cards.value.filter(card => card.columnId === columnId);
    };

    // Add new card
    const addCard = ({ columnId, title, description }) => {
      cards.value.push({
        id: nextCardId.value++,
        columnId,
        title,
        description,
        synced: false
      });
    };

    // Update card
    const updateCard = ({ id, title, description }) => {
      const card = cards.value.find(c => c.id === id);
      if (card) {
        card.title = title;
        card.description = description;
      }
    };

    // Delete card
    const deleteCard = (cardId) => {
      const index = cards.value.findIndex(c => c.id === cardId);
      if (index !== -1) {
        cards.value.splice(index, 1);
      }
    };

    // Add new column
    const addColumn = (title) => {
      const colors = ['#667eea', '#764ba2', '#4facfe', '#43e97b', '#f5576c', '#f093fb'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      columns.value.push({
        id: nextColumnId.value++,
        title,
        color: randomColor,
        synced: false
      });
    };

    // Delete column
    const deleteColumn = (columnId) => {
      // Delete all cards in the column
      cards.value = cards.value.filter(card => card.columnId !== columnId);
      
      // Delete the column
      const index = columns.value.findIndex(c => c.id === columnId);
      if (index !== -1) {
        columns.value.splice(index, 1);
      }
    };

    // Handle card drop
    const handleDrop = ({ cardId, targetColumnId }) => {
      const card = cards.value.find(c => c.id === cardId);
      if (card) {
        card.columnId = targetColumnId;
      }
    };


    const showToast = ref(false);
    const toastMessage = ref('');
    const isToastError = ref(false);
    let toastTimeout = null;

    const displayToast = (message, isError = false) => {
      toastMessage.value = message;
      isToastError.value = isError;
      showToast.value = true;
      
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        showToast.value = false;
      }, 3000);
    };

    // Handle Save Status button click
    const handleSaveStatus = async () => {
      try {
        console.log('Saving status...');
        displayToast('Syncing with server...', false);
        
        // 1. Fetch current DB state
        const dbColumns = await fetchColumns();
        const dbCards = await fetchCards();

        // 2. Identify and Delete Removed Items
        // Get local IDs (sync everything)
        const localColumnIds = columns.value.map(c => c.id);
        const localCardIds = cards.value.map(c => c.id);

        // Delete columns in DB that are not in local
        for (const dbCol of dbColumns) {
           if (!localColumnIds.includes(dbCol.id)) {
             console.log(`Deleting remote column ${dbCol.id}...`);
             await deleteColumn(dbCol.id);
           }
        }

        // Delete cards in DB that are not in local
        for (const dbCard of dbCards) {
           if (!localCardIds.includes(dbCard.id)) {
             console.log(`Deleting remote card ${dbCard.id}...`);
             await deleteCard(dbCard.id);
           }
        }

        // 3. Create or Update Local Items
        // Sync everything to ensure relationships work
        const userColumns = columns.value;
        const userCards = cards.value;

        // Process Columns
        for (const col of userColumns) {
          if (col.synced) {
            console.log(`Updating column ${col.id}...`);
            await updateColumn(col.id, {
              title: col.title,
              color: col.color
            });
          } else {
            console.log(`Creating column ${col.id}...`);
            const response = await createColumn({
              title: col.title,
              color: col.color
            });
            
            // Check if response contains ID and update local ID
            // This is crucial to maintain sync for next time
            if (response && response.id) {
               const oldId = col.id;
               const newId = response.id;
               col.id = newId;
               
               // Update any cards referencing this column
               cards.value.forEach(card => {
                 if (card.columnId === oldId) {
                   card.columnId = newId;
                 }
               });
            }
            
            col.synced = true;
          }
        }

        // Process Cards
        for (const card of userCards) {
          if (card.synced) {
            console.log(`Updating card ${card.id}...`);
            await updateCard(card.id, {
              title: card.title,
              description: card.description,
              columnId: card.columnId
            });
          } else {
            console.log(`Creating card ${card.id}...`);
            const response = await createCard({
              title: card.title,
              description: card.description,
              columnId: card.columnId
            });
            
            if (response && response.id) {
               card.id = response.id;
            }
            
            card.synced = true;
          }
        }
        
        console.log('Save Status complete!');
        saveData(); // Save new IDs and synced status to localStorage
        displayToast('Board saved successfully! 🎉');
        
      } catch (error) {
        console.error('Error saving status:', error);
        displayToast('Failed to save status', true);
      }
    };

    onMounted(() => {
      loadData();
    });

    return {
      columns,
      getCardsForColumn,
      addCard,
      updateCard,
      deleteCard,
      addColumn,
      deleteColumn,
      handleDrop,
      handleSaveStatus,
      showToast,
      toastMessage,
      isToastError
    };
  }
};
</script>

<style scoped>
.kanban-board {
  padding: var(--spacing-xl);
  min-height: 100vh;
}

.board-header {
  text-align: center;
  margin-bottom: var(--spacing-2xl);
  animation: fadeIn 0.6s ease-out;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
  gap: var(--spacing-lg);
}

.header-text {
  flex: 1;
  text-align: center;
}

.board-header h1 {
  margin-bottom: var(--spacing-sm);
}

.board-header p {
  font-size: 1.125rem;
}

.save-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-lg);
  white-space: nowrap;
  font-size: 0.9375rem;
  font-weight: 600;
}

.save-btn svg {
  flex-shrink: 0;
}

.board-container {
  display: flex;
  gap: var(--spacing-lg);
  overflow-x: auto;
  padding-bottom: var(--spacing-lg);
  align-items: flex-start;
  scroll-snap-type: x mandatory; /* Smart scrolling */
  scroll-padding: 0 var(--spacing-lg);
}

@media (max-width: 768px) {
  .board-container {
    flex-direction: column;
    align-items: center; /* Center columns */
    overflow-x: visible; /* Remove horizontal scroll */
    gap: var(--spacing-lg);
    padding: 0 var(--spacing-md) var(--spacing-lg);
    scroll-snap-type: none; /* Disable horizontal snap */
    height: auto;
  }
}

/* Smooth scrolling */
.board-container {
  scroll-behavior: smooth;
}

/* Hide scrollbar for cleaner look, but keep functionality */
.board-container::-webkit-scrollbar {
  height: 6px;
}

.board-container::-webkit-scrollbar-track {
  background: transparent;
}

.board-container::-webkit-scrollbar-thumb {
  background: var(--surface);
  border-radius: var(--radius-sm);
}

.board-container::-webkit-scrollbar-thumb:hover {
  background: var(--surface-hover);
}
</style>
