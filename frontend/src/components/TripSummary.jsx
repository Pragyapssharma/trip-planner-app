import React from 'react';
import { Grid, Typography, Card, CardContent } from '@mui/material';

const TripSummary = ({ tripData }) => {
    const { trip, plan } = tripData;
    
    return (
        <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ bgcolor: '#e3f2fd' }}>
                    <CardContent>
                        <Typography color="textSecondary" gutterBottom>
                            Total Miles
                        </Typography>
                        <Typography variant="h4">
                            {trip.total_miles.toFixed(0)} mi
                        </Typography>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ bgcolor: '#e8f5e9' }}>
                    <CardContent>
                        <Typography color="textSecondary" gutterBottom>
                            Driving Hours
                        </Typography>
                        <Typography variant="h4">
                            {trip.total_driving_hours.toFixed(1)} hrs
                        </Typography>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ bgcolor: '#fff3e0' }}>
                    <CardContent>
                        <Typography color="textSecondary" gutterBottom>
                            Trip Duration
                        </Typography>
                        <Typography variant="h4">
                            {trip.total_days} days
                        </Typography>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ bgcolor: '#fce4ec' }}>
                    <CardContent>
                        <Typography color="textSecondary" gutterBottom>
                            Cycle Used
                        </Typography>
                        <Typography variant="h4">
                            {trip.current_cycle_used} hrs
                        </Typography>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item xs={12}>
                <Card sx={{ bgcolor: '#f5f5f5' }}>
                    <CardContent>
                        <Typography variant="body2">
                            <strong>Route:</strong> {trip.current_location} → {trip.pickup_location} → {trip.dropoff_location}
                        </Typography>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    );
};

export default TripSummary;
