import { useDraggable } from '@dnd-kit/core';
import Box from '@mui/material/Box';
import { GridElement } from '../../lib/types';
import ElementCard from './ElementCard';

interface DraggableElementProps {
  element: GridElement;
  textColor: string;
  value: string;
  onValueChange: (lineIndex: number, value: string) => void;
}

export default function DraggableElement({
  element,
  textColor,
  value,
  onValueChange,
}: DraggableElementProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: element.lineIndex,
  });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        opacity: isDragging ? 0.35 : 1,
        filter: isDragging ? 'grayscale(0.6)' : 'none',
        transition: 'opacity 160ms ease, filter 160ms ease',
      }}
    >
      <ElementCard
        element={element}
        textColor={textColor}
        value={value}
        onValueChange={(nextValue) => onValueChange(element.lineIndex, nextValue)}
        handleProps={{ ...listeners, ...attributes }}
      />
    </Box>
  );
}
