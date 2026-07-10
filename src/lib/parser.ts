import { z } from 'zod';
import { GridElement, ParseResult } from './types';

const INTEGER_PATTERN = /^-?\d+$/;
const FIELD_COUNT = 5;

export const cellKey = (row: number, col: number): string => `${row}:${col}`;

export const parseSelectOptions = (raw: string): string[] =>
  raw
    .split(',')
    .map((option) => option.trim())
    .filter((option) => option !== '');

const integerField = (fieldName: string) =>
  z
    .string()
    .superRefine((value, ctx) => {
      if (!INTEGER_PATTERN.test(value.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${fieldName} "${value}" is not an integer`,
        });
      }
    })
    .transform((value) => parseInt(value.trim(), 10));

const lineSchema = z
  .object({
    row: integerField('rowNumber'),
    col: integerField('columnNumber'),
    label: z.string().trim().min(1, 'inputLabel must not be empty'),
    type: z.preprocess(
      (value) => String(value).trim().toUpperCase(),
      z.enum(['SELECT', 'TEXT_INPUT'], {
        errorMap: () => ({ message: 'inputType is invalid (expected SELECT or TEXT_INPUT)' }),
      })
    ),
    optionsRaw: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'SELECT' && parseSelectOptions(data.optionsRaw).length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['optionsRaw'],
        message: 'SELECT requires at least one comma-separated option',
      });
    }
  });

export const parseElements = (rawText: string): ParseResult => {
  const elements: GridElement[] = [];
  const errors: ParseResult['errors'] = [];
  const occupiedBy = new Map<string, number>();

  rawText.split('\n').forEach((line, lineIndex) => {
    if (line.trim() === '') {
      return;
    }

    const parts = line.split(';');
    if (parts.length < FIELD_COUNT) {
      errors.push({
        lineIndex,
        message: `expected ${FIELD_COUNT} fields separated by ";", got ${parts.length}`,
      });
      return;
    }

    const result = lineSchema.safeParse({
      row: parts[0],
      col: parts[1],
      label: parts[2],
      type: parts[3],
      // Everything after the 4th ";" belongs to inputOptions.
      optionsRaw: parts.slice(4).join(';'),
    });

    if (!result.success) {
      errors.push({ lineIndex, message: result.error.issues[0].message });
      return;
    }

    const { row, col, label, type, optionsRaw } = result.data;
    const key = cellKey(row, col);
    const occupantLine = occupiedBy.get(key);
    if (occupantLine !== undefined) {
      errors.push({
        lineIndex,
        message: `cell (${row}, ${col}) is already occupied by line ${occupantLine + 1}`,
      });
      return;
    }
    occupiedBy.set(key, lineIndex);

    elements.push({
      lineIndex,
      row,
      col,
      label,
      type,
      options: type === 'SELECT' ? parseSelectOptions(optionsRaw) : [],
      placeholder: type === 'TEXT_INPUT' ? optionsRaw : '',
    });
  });

  return { elements, errors };
};

const withCoordinates = (line: string, row: number, col: number): string => {
  const parts = line.split(';');
  parts[0] = String(row);
  parts[1] = String(col);
  return parts.join(';');
};

/** Move to an empty cell, swap with an occupied one; only coordinate fields are rewritten. */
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
