import axios from 'axios';

// NoCodeBackend API Configuration
const API_BASE = import.meta.env.VITE_NOCODEBACKEND_API_BASE;
const INSTANCE_ID = import.meta.env.VITE_NOCODEBACKEND_INSTANCE_ID;
const TABLE = import.meta.env.VITE_NOCODEBACKEND_TABLE;
const API_KEY = import.meta.env.VITE_NOCODEBACKEND_API_KEY;

// Create axios instance with default config
const apiClient = axios.create({
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
    }
});

// Helper function to build API URL
const buildUrl = (action) => {
    return `${API_BASE}/${action}/${TABLE}?Instance=${INSTANCE_ID}`;
};

// ============================================
// COLUMNS API
// ============================================

/**
 * Fetch all columns from the database
 */
export const fetchColumns = async () => {
    try {
        const url = `${API_BASE}/read/${TABLE}?Instance=${INSTANCE_ID}&sub_table=kanban_col`;
        const response = await apiClient.get(url);

        // NoCodeBackend returns data in response.data.data
        return response.data?.data || [];
    } catch (error) {
        console.error('Error fetching columns:', error);
        throw error;
    }
};

/**
 * Create a new column
 */
export const createColumn = async (columnData) => {
    try {
        const url = `${API_BASE}/create/${TABLE}?Instance=${INSTANCE_ID}`;

        // Get current timestamp in the format NoCodeBackend expects
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

        const response = await apiClient.post(url, {
            sub_table: 'kanban_col',
            date: now,
            ...columnData
        });

        return response.data;
    } catch (error) {
        console.error('Error creating column:', error);
        throw error;
    }
};

/**
 * Update an existing column
 */
export const updateColumn = async (id, columnData) => {
    try {
        const url = `${API_BASE}/update/${TABLE}/${id}?Instance=${INSTANCE_ID}`;
        const response = await apiClient.put(url, {
            sub_table: 'kanban_col',
            ...columnData
        });
        return response.data;
    } catch (error) {
        console.error('Error updating column:', error);
        throw error;
    }
};

/**
 * Delete a column
 */
export const deleteColumn = async (id) => {
    try {
        const url = buildUrl('delete');
        const response = await apiClient.post(url, {
            id,
            sub_table: 'column'
        });
        return response.data;
    } catch (error) {
        console.error('Error deleting column:', error);
        throw error;
    }
};

// ============================================
// CARDS API
// ============================================

/**
 * Fetch all cards from the database
 */
export const fetchCards = async () => {
    try {
        const url = `${API_BASE}/read/${TABLE}?Instance=${INSTANCE_ID}&sub_table=kanban_card`;
        const response = await apiClient.get(url);

        // NoCodeBackend returns data in response.data.data
        // Need to map columnid (lowercase from API) to columnId (camelCase for app)
        // And map desc (from DB) to description (app)
        const cards = response.data?.data || [];
        return cards.map(card => ({
            ...card,
            columnId: card.columnid || card.columnId, // Handle both cases just to be safe
            description: card.desc || card.description
        }));
    } catch (error) {
        console.error('Error fetching cards:', error);
        throw error;
    }
};

/**
 * Create a new card
 */
export const createCard = async (cardData) => {
    try {
        const url = `${API_BASE}/create/${TABLE}?Instance=${INSTANCE_ID}`;

        // Get current timestamp in the format NoCodeBackend expects
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

        // Extract columnId to map it to columnid (lowercase) as per API requirement
        // Extract description to map to desc
        const { columnId, description, ...otherData } = cardData;

        const response = await apiClient.post(url, {
            sub_table: 'kanban_card',
            date: now,
            columnid: columnId,
            desc: description,
            ...otherData
        });

        return response.data;
    } catch (error) {
        console.error('Error creating card:', error);
        throw error;
    }
};

/**
 * Update an existing card
 */
export const updateCard = async (id, cardData) => {
    try {
        const url = `${API_BASE}/update/${TABLE}/${id}?Instance=${INSTANCE_ID}`;

        // Handle columnId mapping if present
        const payload = {
            sub_table: 'kanban_card',
            ...cardData
        };

        // Map columnId -> columnid
        if (payload.columnId) {
            payload.columnid = payload.columnId;
            delete payload.columnId;
        }

        // Map description -> desc
        if (payload.description !== undefined) {
            payload.desc = payload.description;
            delete payload.description;
        }

        const response = await apiClient.put(url, payload);
        return response.data;
    } catch (error) {
        console.error('Error updating card:', error);
        throw error;
    }
};

/**
 * Delete a card
 */
export const deleteCard = async (id) => {
    try {
        const url = buildUrl('delete');
        const response = await apiClient.post(url, {
            id,
            sub_table: 'card'
        });
        return response.data;
    } catch (error) {
        console.error('Error deleting card:', error);
        throw error;
    }
};

// ============================================
// MIGRATION HELPERS
// ============================================

/**
 * Migrate existing localStorage data to NoCodeBackend
 */
export const migrateLocalStorageData = async () => {
    try {
        // Get data from localStorage
        const localColumns = localStorage.getItem('kanban-columns');
        const localCards = localStorage.getItem('kanban-cards');

        if (!localColumns && !localCards) {
            console.log('No localStorage data to migrate');
            return { success: true, message: 'No data to migrate' };
        }

        const columns = localColumns ? JSON.parse(localColumns) : [];
        const cards = localCards ? JSON.parse(localCards) : [];

        // Migrate columns
        for (const column of columns) {
            await createColumn({
                id: column.id,
                title: column.title,
                color: column.color
            });
        }

        // Migrate cards
        for (const card of cards) {
            await createCard({
                id: card.id,
                columnId: card.columnId,
                title: card.title,
                description: card.description
            });
        }

        console.log('Migration completed successfully');
        return {
            success: true,
            message: `Migrated ${columns.length} columns and ${cards.length} cards`
        };
    } catch (error) {
        console.error('Error during migration:', error);
        throw error;
    }
};
