import React from 'react';
import { Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';

const ELDLog = ({ day }) => {
    const statusColors = {
        off_duty: '#4caf50',
        driving: '#2196f3',
        on_duty_not_driving: '#ff9800',
        sleeper_berth: '#9c27b0'
    };

    const statusLabels = {
        off_duty: 'Off Duty',
        driving: 'Driving',
        on_duty_not_driving: 'On Duty (Not Driving)',
        sleeper_berth: 'Sleeper Berth'
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Day {day.day_number} - {day.date}
            </Typography>
            
            <Box sx={{ mb: 2 }}>
                <Chip label={`Driving: ${day.driving_hours.toFixed(1)} hrs`} color="primary" sx={{ mr: 1 }} />
                <Chip label={`On Duty: ${day.on_duty_hours.toFixed(1)} hrs`} color="warning" sx={{ mr: 1 }} />
                <Chip label={`Off Duty: ${day.off_duty_hours.toFixed(1)} hrs`} color="success" sx={{ mr: 1 }} />
                <Chip label={`Miles: ${day.miles_driven.toFixed(0)} mi`} color="secondary" />
            </Box>

            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                            <TableCell>Start</TableCell>
                            <TableCell>End</TableCell>
                            <TableCell>Hours</TableCell>
                            <TableCell>Status</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {day.statuses.map((status, index) => (
                            <TableRow key={index}>
                                <TableCell>{status.start}</TableCell>
                                <TableCell>{status.end}</TableCell>
                                <TableCell>{status.hours.toFixed(1)}</TableCell>
                                <TableCell>
                                    <Chip 
                                        label={statusLabels[status.status] || status.status}
                                        size="small"
                                        sx={{ bgcolor: statusColors[status.status] + '33', color: statusColors[status.status] }}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="textSecondary">
                    <strong>Remarks:</strong>
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    {day.remarks.map((remark, index) => (
                        <Chip key={index} label={`${remark.time} - ${remark.location}`} size="small" variant="outlined" />
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

export default ELDLog;
