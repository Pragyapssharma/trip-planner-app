import React, { useState } from 'react';
import {
    Grid,
    TextField,
    Button,
    CircularProgress,
    Typography
} from '@mui/material';

const TripForm = ({ onSubmit, loading }) => {
    const [formData, setFormData] = useState({
        current_location: '',
        pickup_location: '',
        dropoff_location: '',
        current_cycle_used: 0,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit}>
            <Typography variant="h6" gutterBottom>
                Enter Trip Details
            </Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        required
                        label="Current Location"
                        name="current_location"
                        value={formData.current_location}
                        onChange={handleChange}
                        placeholder="e.g., Los Angeles, CA"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        required
                        label="Pickup Location"
                        name="pickup_location"
                        value={formData.pickup_location}
                        onChange={handleChange}
                        placeholder="e.g., San Francisco, CA"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        required
                        label="Dropoff Location"
                        name="dropoff_location"
                        value={formData.dropoff_location}
                        onChange={handleChange}
                        placeholder="e.g., Seattle, WA"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        required
                        type="number"
                        label="Current Cycle Used (Hours)"
                        name="current_cycle_used"
                        value={formData.current_cycle_used}
                        onChange={handleChange}
                        inputProps={{ min: 0, max: 70, step: 0.5 }}
                        helperText="Hours already used in 70hr/8day cycle"
                    />
                </Grid>
                <Grid item xs={12}>
                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{ py: 2 }}
                    >
                        {loading ? <CircularProgress size={24} /> : 'Plan Trip'}
                    </Button>
                </Grid>
            </Grid>
        </form>
    );
};

export default TripForm;
