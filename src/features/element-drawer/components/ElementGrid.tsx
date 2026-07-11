import { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { alpha, useTheme } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { GridElement } from '../types';
import { cellKey } from '../utils/cellKey';
import { computeBounds, computeCellBackgrounds } from '../utils/cellColoring';
import { readableTextColor } from 'utils/wcagContrast';
import ElementCard from './ElementCard';
import GridCell from './GridCell';

const GRID_PADDING = 1;
const MAX_RENDERED_CELLS = 2500;

interface ElementGridProps {
  elements: GridElement[];
  selectColor: string;
  textInputColor: string;
  values: Record<number, string>;
  onValueChange: (lineIndex: number, value: string) => void;
  onMoveElement: (sourceLineIndex: number, targetRow: number, targetCol: number) => void;
}

const buildRange = (from: number, to: number): number[] => {
  const range: number[] = [];
  for (let value = from; value <= to; value += 1) {
    range.push(value);
  }
  return range;
};

export default function ElementGrid({
  elements,
  selectColor,
  textInputColor,
  values,
  onValueChange,
  onMoveElement,
}: ElementGridProps) {
  const [activeElement, setActiveElement] = useState<GridElement | null>(null);
  const theme = useTheme();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const bounds = useMemo(() => computeBounds(elements, GRID_PADDING), [elements]);

  const elementsByCell = useMemo(() => {
    const map = new Map<string, GridElement>();
    elements.forEach((element) => map.set(cellKey(element.row, element.col), element));
    return map;
  }, [elements]);

  const backgrounds = useMemo(
    () => computeCellBackgrounds(elements, selectColor, textInputColor),
    [elements, selectColor, textInputColor]
  );

  if (!bounds) {
    return <Alert severity="info">Add at least one valid line above to render the grid.</Alert>;
  }

  const rows = buildRange(bounds.minRow, bounds.maxRow);
  const cols = buildRange(bounds.minCol, bounds.maxCol);

  if (rows.length * cols.length > MAX_RENDERED_CELLS) {
    return (
      <Alert severity="warning">
        The grid spans {rows.length} × {cols.length} cells, which is above the render limit of{' '}
        {MAX_RENDERED_CELLS}. Bring the coordinates closer together to display it.
      </Alert>
    );
  }

  const handleDragStart = (event: DragStartEvent) => {
    const element = elements.filter((item) => item.lineIndex === event.active.id)[0];
    setActiveElement(element || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveElement(null);
    const target = event.over?.data.current as { row: number; col: number } | undefined;
    if (target) {
      onMoveElement(Number(event.active.id), target.row, target.col);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveElement(null)}
    >
      <Box sx={{ overflowX: 'auto', pb: 0.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols.length}, minmax(180px, 1fr))`,
            gap: 1.25,
            minWidth: 0,
          }}
        >
          {rows.map((row) =>
            cols.map((col) => {
              const key = cellKey(row, col);
              const background = backgrounds.get(key);
              const element = elementsByCell.get(key);
              return (
                <GridCell
                  key={key}
                  row={row}
                  col={col}
                  element={element}
                  background={background}
                  textColor={readableTextColor(background || theme.palette.background.paper)}
                  value={element ? values[element.lineIndex] || '' : ''}
                  onValueChange={onValueChange}
                />
              );
            })
          )}
        </Box>
      </Box>

      <DragOverlay dropAnimation={{ duration: 250, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
        {activeElement && (
          <Box
            sx={(theme) => ({
              p: 1,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              boxShadow: `0 12px 32px ${alpha(theme.palette.grey[900], 0.28)}`,
              transform: 'scale(1.05)',
              cursor: 'grabbing',
            })}
          >
            <ElementCard
              element={activeElement}
              textColor="#000000"
              value={values[activeElement.lineIndex] || ''}
              onValueChange={() => undefined}
            />
          </Box>
        )}
      </DragOverlay>
    </DndContext>
  );
}
