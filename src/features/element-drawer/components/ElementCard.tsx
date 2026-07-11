import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import Stack from '@mui/material/Stack';
import { GridElement } from '../types';
import FormElementView from './FormElementView';

interface ElementCardProps {
  element: GridElement;
  textColor: string;
  value: string;
  onValueChange: (value: string) => void;
  handleProps?: Record<string, unknown>;
}

export default function ElementCard({
  element,
  textColor,
  value,
  onValueChange,
  handleProps,
}: ElementCardProps) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Box
        {...handleProps}
        aria-label={`Drag ${element.label}`}
        sx={(theme) => ({
          display: 'flex',
          cursor: handleProps ? 'grab' : 'grabbing',
          touchAction: 'none',
          borderRadius: 1,
          '&:hover': { backgroundColor: alpha(theme.palette.grey[400], 0.18) },
          '&:active': { cursor: 'grabbing' },
        })}
      >
        <DragIndicatorIcon fontSize="small" htmlColor={textColor} />
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <FormElementView
          element={element}
          textColor={textColor}
          value={value}
          onValueChange={onValueChange}
        />
      </Box>
    </Stack>
  );
}
