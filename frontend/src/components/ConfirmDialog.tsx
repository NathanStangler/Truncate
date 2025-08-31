import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ open, title, description, confirmText = 'Confirm', onConfirm, onCancel }) => (
    <Dialog open={open} onClose={onCancel}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
            {description && (
                <Typography variant="body2">{description}</Typography>
            )}
        </DialogContent>
        <DialogActions>
            <Button onClick={onCancel} color="inherit">
                Cancel
            </Button>
            <Button onClick={onConfirm} color="error" variant="contained">
                {confirmText}
            </Button>
        </DialogActions>
    </Dialog>
);

export default ConfirmDialog;
