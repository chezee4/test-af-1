import { GridElement } from '../types';
import { parseElements } from './parseElements';

const withCoordinates = (line: string, row: number, col: number): string => {
  const parts = line.split(';');
  parts[0] = String(row);
  parts[1] = String(col);
  return parts.join(';');
};

export const applyMove = (
  rawText: string,
  sourceLineIndex: number,
  targetRow: number,
  targetCol: number
): string => {
  const { elements } = parseElements(rawText);

  let source: GridElement | undefined;
  let target: GridElement | undefined;
  elements.forEach((element) => {
    if (element.lineIndex === sourceLineIndex) {
      source = element;
    }
    if (element.row === targetRow && element.col === targetCol) {
      target = element;
    }
  });

  if (!source || (source.row === targetRow && source.col === targetCol)) {
    return rawText;
  }

  const lines = rawText.split('\n');
  lines[source.lineIndex] = withCoordinates(lines[source.lineIndex], targetRow, targetCol);
  if (target) {
    lines[target.lineIndex] = withCoordinates(lines[target.lineIndex], source.row, source.col);
  }
  return lines.join('\n');
};
