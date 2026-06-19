import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const planTrip = async (data) => {
    try {
        const response = await api.post('/trip/plan/', data);
        return response.data;
    } catch (error) {
        console.error('Error planning trip:', error);
        throw error;
    }
};

export const getTrip = async (tripId) => {
    try {
        const response = await api.get(`/trip/${tripId}/`);
        return response.data;
    } catch (error) {
        console.error('Error getting trip:', error);
        throw error;
    }
};

export const getTripLogs = async (tripId) => {
    try {
        const response = await api.get(`/trip/${tripId}/logs/`);
        return response.data;
    } catch (error) {
        console.error('Error getting trip logs:', error);
        throw error;
    }
};
