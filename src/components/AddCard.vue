<template>
  <div class="add-card">
    <button 
      v-if="!isAdding" 
      class="add-card-btn"
      @click="startAdding"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
      Add card
    </button>

    <div v-else class="add-card-form">
      <input
        v-model="title"
        type="text"
        placeholder="Card title"
        class="card-input"
        @keydown.enter="addCard"
        @keydown.esc="cancel"
        ref="titleInput"
      />
      <textarea
        v-model="description"
        placeholder="Description (optional)"
        class="card-textarea"
        @keydown.esc="cancel"
      ></textarea>
      <div class="form-actions">
        <button class="btn-primary" @click="addCard">Add</button>
        <button class="btn-secondary" @click="cancel">Cancel</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, nextTick } from 'vue';

export default {
  name: 'AddCard',
  emits: ['add-card'],
  setup(props, { emit }) {
    const isAdding = ref(false);
    const title = ref('');
    const description = ref('');
    const titleInput = ref(null);

    const startAdding = async () => {
      isAdding.value = true;
      await nextTick();
      titleInput.value?.focus();
    };

    const addCard = () => {
      if (title.value.trim()) {
        emit('add-card', {
          title: title.value.trim(),
          description: description.value.trim()
        });
        
        // Reset form
        title.value = '';
        description.value = '';
        isAdding.value = false;
      }
    };

    const cancel = () => {
      title.value = '';
      description.value = '';
      isAdding.value = false;
    };

    return {
      isAdding,
      title,
      description,
      titleInput,
      startAdding,
      addCard,
      cancel
    };
  }
};
</script>

<style scoped>
.add-card {
  width: 100%;
}

.add-card-btn {
  width: 100%;
  padding: var(--spacing-md);
  background: var(--surface);
  color: var(--text-secondary);
  border: 1px dashed var(--glass-border);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all var(--transition-base);
}

.add-card-btn:hover {
  background: var(--surface-hover);
  color: var(--text-primary);
  border-color: var(--primary);
  border-style: solid;
}

.add-card-btn svg {
  transition: transform var(--transition-base);
}

.add-card-btn:hover svg {
  transform: rotate(90deg);
}

.add-card-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  background: var(--surface);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  animation: scaleIn 0.2s ease-out;
}

.card-input,
.card-textarea {
  font-size: 0.875rem;
}

.card-textarea {
  min-height: 3rem;
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.form-actions button {
  flex: 1;
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: 0.8125rem;
}
</style>
