import React from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'

export default function ConfirmDialog({ open, title, description, confirmText = 'Confirm', onClose, onConfirm }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 900, pb: 0.6 }}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ color: 'text.secondary' }}>{description}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2.25, pt: 1 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="error" onClick={onConfirm} sx={{ minWidth: 112 }}>
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
