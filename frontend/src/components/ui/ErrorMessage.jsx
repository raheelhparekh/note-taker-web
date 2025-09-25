import { Alert, Snackbar, AlertTitle } from '@mui/material';
import { useState, useEffect } from 'react';

const ErrorMessage = ({ 
  error, 
  severity = 'error',
  showSnackbar = false,
  autoHideDuration = 6000,
  onClose
}) => {
  const [open, setOpen] = useState(Boolean(error));

  useEffect(() => {
    setOpen(Boolean(error));
  }, [error]);

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
    onClose?.();
  };

  if (!error) return null;

  const errorMessage = typeof error === 'string' ? error : error.message || 'An error occurred';

  if (showSnackbar) {
    return (
      <Snackbar
        open={open}
        autoHideDuration={autoHideDuration}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleClose} severity={severity} sx={{ width: '100%' }}>
          {errorMessage}
        </Alert>
      </Snackbar>
    );
  }

  return (
    <Alert severity={severity} onClose={onClose} sx={{ mb: 2 }}>
      <AlertTitle>{severity === 'error' ? 'Error' : 'Warning'}</AlertTitle>
      {errorMessage}
    </Alert>
  );
};

export default ErrorMessage;