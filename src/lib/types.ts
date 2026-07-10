export type InputType = 'SELECT' | 'TEXT_INPUT';

export interface GridElement {
  /** Stable identity: index of the source line inside the raw input text. */
  lineIndex: number;
  row: number;
  col: number;
  label: string;
  type: InputType;
  options: string[];
  placeholder: string;
}

export interface ParseError {
  lineIndex: number;
  message: string;
}

export interface ParseResult {
  elements: GridElement[];
  errors: ParseError[];
}

export interface GridBounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}
