<template>
  <div 
    class="kanban-column glass-card"
    @drop="onDrop"
    @dragover.prevent
    @dragenter.prevent
  >
    <div class="column-header">
      <div class="column-title-section">
        <div class="column-indicator" :style="{ background: column.color }"></div>
        <h3>{{ column.title }}</h3>
        <span class="card-count">{{ cards.length }}</span>
      </div>
      <button 
        v-if="!isDefaultColumn"
        class="btn-icon delete-btn" 
        @click="$emit('delete-column', column.id)"
        title="Delete column"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
        </svg>
      </button>
    </div>

    <div class="cards-container">
      <KanbanCard
        v-for="card in cards"
        :key="card.id"
        :card="card"
        @update-card="$emit('update-card', $event)"
        @delete-card="$emit('delete-card', $event)"
      />
    </div>

    <AddCard @add-card="handleAddCard" />
  </div>
</template>

<script>
import { computed } from 'vue';
import KanbanCard from './KanbanCard.vue';
import AddCard from './AddCard.vue';
import { DEFAULT_COLUMN_IDS } from '../services/initial.js';

export default {
  name: 'KanbanColumn',
  components: {
    KanbanCard,
    AddCard
  },
  props: {
    column: {
      type: Object,
      required: true
    },
    cards: {
      type: Array,
      default: () => []
    }
  },
  emits: ['add-card', 'update-card', 'delete-card', 'delete-column', 'drop'],
  setup(props, { emit }) {
    // Check if this is a default column (should not be deletable)
    const isDefaultColumn = computed(() => {
      return DEFAULT_COLUMN_IDS.includes(props.column.id);
    });

    const handleAddCard = ({ title, description }) => {
      emit('add-card', {
        columnId: props.column.id,
        title,
        description
      });
    };

    const onDrop = (e) => {
      e.preventDefault();
      const cardId = parseInt(e.dataTransfer.getData('cardId'));
      
      if (cardId) {
        emit('drop', {
          cardId,
          targetColumnId: props.column.id
        });
      }
    };

    return {
      isDefaultColumn,
      handleAddCard,
      onDrop
    };
  }
};
</script>

<style scoped>
.kanban-column {
  min-width: 320px;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  padding: var(--spacing-lg);
  animation: slideIn 0.4s ease-out;
  transition: all var(--transition-base);
  scroll-snap-align: start; /* Snap to start */
  flex-shrink: 0; /* Prevent shrinking */
}

@media (max-width: 768px) {
  .kanban-column {
    min-width: 100%;
    max-width: 100%;
    width: 100%;
    scroll-snap-align: none;
    margin-bottom: var(--spacing-md);
  }
}

.kanban-column:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.column-title-section {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
}

.column-indicator {
  width: 4px;
  height: 24px;
  border-radius: var(--radius-sm);
  box-shadow: 0 0 12px currentColor;
}

.column-title-section h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
}

.card-count {
  background: var(--surface);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  min-width: 1.5rem;
  text-align: center;
}

.delete-btn {
  opacity: 0;
  transition: all var(--transition-base);
}

.kanban-column:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  color: var(--danger);
  background: rgba(245, 87, 108, 0.1);
}

.cards-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  min-height: 100px;
  margin-bottom: var(--spacing-md);
}

/* Drag over effect */
.kanban-column {
  position: relative;
}

.kanban-column::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg);
  border: 2px dashed transparent;
  pointer-events: none;
  transition: all var(--transition-base);
}

.kanban-column:has(.cards-container:hover)::after {
  border-color: var(--primary);
  background: rgba(102, 126, 234, 0.05);
}
</style>
