<template>
  <div 
    class="kanban-card glass-card"
    :class="{ 'is-dragging': isDragging, 'is-editing': isEditing }"
    draggable="true"
    @dragstart="onDragStart"
    @dragend="onDragEnd"
  >
    <div v-if="!isEditing" class="card-content" @dblclick="startEdit">
      <h4 class="card-title">{{ card.title }}</h4>
      <p v-if="card.description" class="card-description">{{ card.description }}</p>
      
      <div class="card-actions">
        <button class="btn-icon" @click="startEdit" title="Edit card">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button v-if="!isDefaultCard" class="btn-icon delete-btn" @click="handleDelete" title="Delete card">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
      </div>
    </div>

    <div v-else class="card-edit-form">
      <input
        v-model="editTitle"
        type="text"
        placeholder="Card title"
        class="edit-input"
        @keydown.enter="saveEdit"
        @keydown.esc="cancelEdit"
        ref="titleInput"
      />
      <textarea
        v-model="editDescription"
        placeholder="Description (optional)"
        class="edit-textarea"
        @keydown.esc="cancelEdit"
      ></textarea>
      <div class="edit-actions">
        <button class="btn-primary" @click="saveEdit">Save</button>
        <button class="btn-secondary" @click="cancelEdit">Cancel</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick } from 'vue';
import { DEFAULT_CARD_IDS } from '../services/initial.js';

export default {
  name: 'KanbanCard',
  props: {
    card: {
      type: Object,
      required: true
    }
  },
  emits: ['update-card', 'delete-card'],
  setup(props, { emit }) {
    const isDragging = ref(false);
    const isEditing = ref(false);
    const editTitle = ref('');
    const editDescription = ref('');
    const titleInput = ref(null);

    // Check if this is a default card (should not be deletable)
    const isDefaultCard = computed(() => {
      return DEFAULT_CARD_IDS.includes(props.card.id);
    });

    const onDragStart = (e) => {
      isDragging.value = true;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('cardId', props.card.id.toString());
    };

    const onDragEnd = () => {
      isDragging.value = false;
    };

    const startEdit = async () => {
      isEditing.value = true;
      editTitle.value = props.card.title;
      editDescription.value = props.card.description || '';
      
      await nextTick();
      titleInput.value?.focus();
    };

    const saveEdit = () => {
      if (editTitle.value.trim()) {
        emit('update-card', {
          id: props.card.id,
          title: editTitle.value.trim(),
          description: editDescription.value.trim()
        });
        isEditing.value = false;
      }
    };

    const cancelEdit = () => {
      isEditing.value = false;
      editTitle.value = '';
      editDescription.value = '';
    };

    const handleDelete = () => {
      emit('delete-card', props.card.id);
    };

    return {
      isDragging,
      isEditing,
      isDefaultCard,
      editTitle,
      editDescription,
      titleInput,
      onDragStart,
      onDragEnd,
      startEdit,
      saveEdit,
      cancelEdit,
      handleDelete
    };
  }
};
</script>

<style scoped>
.kanban-card {
  padding: var(--spacing-md);
  cursor: grab;
  transition: all var(--transition-base);
  animation: scaleIn 0.3s ease-out;
  position: relative;
  overflow: hidden;
}

.kanban-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary-gradient);
  opacity: 0;
  transition: opacity var(--transition-base);
}

.kanban-card:hover::before {
  opacity: 1;
}

.kanban-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  background: rgba(255, 255, 255, 0.12);
}

.kanban-card:active {
  cursor: grabbing;
}

.kanban-card.is-dragging {
  opacity: 0.5;
  transform: rotate(2deg);
}

.kanban-card.is-editing {
  cursor: default;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.card-title {
  font-size: 0.9375rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.4;
}

.card-description {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

.card-actions {
  display: flex;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-xs);
  opacity: 0;
  transition: opacity var(--transition-base);
}

.kanban-card:hover .card-actions {
  opacity: 1;
}

.card-actions .btn-icon {
  padding: 0.375rem;
  width: auto;
  height: auto;
}

.delete-btn:hover {
  color: var(--danger);
  background: rgba(245, 87, 108, 0.1);
}

/* Edit Form */
.card-edit-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.edit-input,
.edit-textarea {
  font-size: 0.875rem;
}

.edit-textarea {
  min-height: 3rem;
  resize: vertical;
}

.edit-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.edit-actions button {
  flex: 1;
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: 0.8125rem;
}
</style>
