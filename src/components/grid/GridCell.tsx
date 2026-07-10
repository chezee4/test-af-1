import { useDroppable } from '@dnd-kit/core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { GridElement } from '../../lib/types';
import { cellKey } from '../../lib/parser';
import DraggableElement from './DraggableElement';

interface GridCellProps {
  row: number;
  col: number;
  element?: GridElement;
  background?: string;
  textColor: string;
  value: string;
  onValueChange: (lineIndex: number, value: string) => void;
}

export default function GridCell({
  row,
  col,
  element,
  background,
  textColor,
  value,
  onValueChange,
}: GridCellProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: cellKey(row, col),
    data: { row, col },
  });

  return (
    <Box
      ref={setNodeRef}
      data-testid={`cell-${row}-${col}`}
      sx={{
        position: 'relative',
        minHeight: 96,
        p: 1,
        pt: 3.25,
        borderRadius: 2,
        border: '1px',
        borderStyle: element ? 'solid' : 'dashed',
        borderColor: isOver ? 'primary.main' : 'rgba(15, 23, 42, 0.1)',
        backgroundColor: background || (element ? '#FFFFFF' : 'rgba(148, 163, 184, 0.07)'),
        boxShadow: isOver ? '0 0 0 3px rgba(79, 70, 229, 0.25)' : 'none',
        transform: isOver ? 'scale(1.02)' : 'scale(1)',
        transition:
          'background-color 240ms ease, box-shadow 160ms ease, transform 160ms ease, border-color 160ms ease',
      }}
    >
      <Typography
        variant="caption"
        sx={{
          position: 'absolute',
          top: 4,
          right: 8,
          fontSize: 11,
          color: textColor,
          pointerEvents: 'none',
        }}
      >
        {row},{col}
      </Typography>

      {element && (
        <DraggableElement
          element={element}
          textColor={textColor}
          value={value}
          onValueChange={onValueChange}
        />
      )}
    </Box>
  );
}
