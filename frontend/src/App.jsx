import React, { useState } from 'react';
import { Container, Typography, Box, Paper, Alert, CircularProgress } from '@mui/material';
import TripForm from './components/TripForm';
import RouteMap from './components/RouteMap';
import ELDLog from './components/ELDLog';
import TripSummary from './components/TripSummary';
import { planTrip } from './services/api';
import './App.css';

function App() {
    const [tripData, setTripData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handlePlanTrip = async (formData) => {
        setLoading(true);
        setError(null);
        try {
            const response = await planTrip(formData);
            setTripData(response);
        } catch (err) {
            console.error('Error:', err);
            setError(err.response?.data?.error || err.message || 'An error occurred');
        }
        setLoading(false);
    };

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
                🚛 Trip Planner & ELD Logs
            </Typography>
            
            <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
                <TripForm onSubmit={handlePlanTrip} loading={loading} />
            </Paper>

            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {tripData && !loading && (
                <>
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h5" gutterBottom>
                            📊 Trip Summary
                        </Typography>
                        <Paper elevation={2} sx={{ p: 3 }}>
                            <TripSummary tripData={tripData} />
                        </Paper>
                    </Box>

                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h5" gutterBottom>
                            🗺️ Route Map
                        </Typography>
                        <Paper elevation={2} sx={{ p: 2, height: '500px' }}>
                            <RouteMap 
                                current={tripData.trip.current_location}
                                pickup={tripData.trip.pickup_location}
                                dropoff={tripData.trip.dropoff_location}
                                coordinates={tripData.coordinates}
                            />
                        </Paper>
                    </Box>

                    <Box>
                        <Typography variant="h5" gutterBottom>
                            📋 ELD Log Sheets
                        </Typography>
                        {tripData.plan.days.map((day, index) => (
                            <Paper key={index} elevation={2} sx={{ p: 3, mb: 3 }}>
                                <ELDLog day={day} />
                            </Paper>
                        ))}
                    </Box>
                </>
            )}
        </Container>
    );
}

export default App;
