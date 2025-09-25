import { CircularProgress, Box } from '@mui/material';

const LoadingSpinner = ({ 
  size = 40, 
  color = 'primary',
  fullScreen = false,
  message = 'Loading...' 
}) => {
  const content = (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={2}
      p={2}
    >
      <CircularProgress size={size} color={color} />
      {message && (
        <Box color="text.secondary" fontSize="0.875rem">
          {message}
        </Box>
      )}
    </Box>
  );

  if (fullScreen) {
    return (
      <Box
        position="fixed"
        top={0}
        left={0}
        right={0}
        bottom={0}
        display="flex"
        alignItems="center"
        justifyContent="center"
        bgcolor="rgba(255, 255, 255, 0.9)"
        zIndex={9999}
      >
        {content}
      </Box>
    );
  }

  return content;
};

export default LoadingSpinner;