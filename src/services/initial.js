// Default initial data for Kanban board

export const DEFAULT_COLUMNS = [
    { id: 1, title: 'To Do', color: '#667eea' },
    { id: 2, title: 'In Progress', color: '#764ba2' },
    { id: 3, title: 'Done', color: '#43e97b' }
];

export const DEFAULT_CARDS = [
    { id: 1, columnId: 1, title: 'Design new feature', description: 'Create mockups and wireframes' },
    { id: 2, columnId: 1, title: 'Review pull requests', description: 'Check team submissions' },
    { id: 3, columnId: 2, title: 'Implement authentication', description: 'Add JWT-based auth' },
    { id: 4, columnId: 3, title: 'Setup project', description: 'Initialize Vue + Vite' }
];

export const INITIAL_NEXT_COLUMN_ID = 4;
export const INITIAL_NEXT_CARD_ID = 5;

// Export IDs of default items (these should not be deletable)
export const DEFAULT_COLUMN_IDS = DEFAULT_COLUMNS.map(col => col.id);
export const DEFAULT_CARD_IDS = DEFAULT_CARDS.map(card => card.id);

// Import API functions
import { fetchColumns, fetchCards } from './api.js';

/**
 * Fetch columns from database and append to defaults
 * @returns {Promise<Array>} Combined array of default + database columns
 */
export const DATABASE_COLUMNS = async () => {
    try {
        const dbColumns = await fetchColumns();
        // Append database columns to defaults
        return [...DEFAULT_COLUMNS, ...dbColumns];
    } catch (error) {
        console.error('Error fetching database columns:', error);
        // Return only defaults if fetch fails
        return [...DEFAULT_COLUMNS];
    }
};

/**
 * Fetch cards from database and append to defaults
 * @returns {Promise<Array>} Combined array of default + database cards
 */
export const DATABASE_CARDS = async () => {
    try {
        const dbCards = await fetchCards();
        // Append database cards to defaults
        return [...DEFAULT_CARDS, ...dbCards];
    } catch (error) {
        console.error('Error fetching database cards:', error);
        // Return only defaults if fetch fails
        return [...DEFAULT_CARDS];
    }
};
