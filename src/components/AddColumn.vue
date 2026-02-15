<template>
  <div class="add-column">
    <button 
      v-if="!isAdding" 
      class="add-column-btn glass-card"
      @click="startAdding"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
      <span>Add column</span>
    </button>

    <div v-else class="add-column-form glass-card">
      <input
        v-model="title"
        type="text"
        placeholder="Column title"
        class="column-input"
        @keydown.enter="addColumn"
        @keydown.esc="cancel"
        ref="titleInput"
      />
      <div class="form-actions">
        <button class="btn-primary" @click="addColumn">Add</button>
        <button class="btn-secondary" @click="cancel">Cancel</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, nextTick } from 'vue';

export default {
  name: 'AddColumn',
  emits: ['add-column'],
  setup(props, { emit }) {
    const isAdding = ref(false);
    const title = ref('');
    const titleInput = ref(null);

    const startAdding = async () => {
      isAdding.value = true;
      await nextTick();
      titleInput.value?.focus();
    };

    const addColumn = () => {
      if (title.value.trim()) {
        emit('add-column', title.value.trim());
        title.value = '';
        isAdding.value = false;
      }
    };

    const cancel = () => {
      title.value = '';
      isAdding.value = false;
    };

    return {
      isAdding,
      title,
      titleInput,
      startAdding,
      addColumn,
      cancel
    };
  }
};
</script>

<style scoped>
.add-column {
  min-width: 280px;
  max-width: 280px;
}

.add-column-btn {
  width: 100%;
  min-height: 120px;
  padding: var(--spacing-lg);
  background: var(--surface);
  border: 2px dashed var(--glass-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  transition: all var(--transition-base);
  animation: fadeIn 0.4s ease-out;
}

.add-column-btn:hover {
  background: var(--surface-hover);
  border-color: var(--primary);
  border-style: solid;
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.add-column-btn span {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: color var(--transition-base);
}

.add-column-btn:hover span {
  color: var(--text-primary);
}

.add-column-btn svg {
  color: var(--text-tertiary);
  transition: all var(--transition-base);
}

.add-column-btn:hover svg {
  color: var(--primary);
  transform: rotate(90deg);
}

.add-column-form {
  padding: var(--spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  animation: scaleIn 0.3s ease-out;
}

.column-input {
  font-size: 0.9375rem;
  font-weight: 500;
}

.form-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.form-actions button {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.875rem;
}
</style>
