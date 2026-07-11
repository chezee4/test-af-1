import { useMemo, useState } from 'react';
import { DEFAULT_INPUT, DEFAULT_SELECT_COLOR, DEFAULT_TEXT_INPUT_COLOR } from '../constants';
import { applyMove } from '../utils/applyMove';
import { parseElements } from '../utils/parseElements';

export const useElementDrawer = () => {
  const [rawText, setRawText] = useState(DEFAULT_INPUT);
  const [selectColor, setSelectColor] = useState(DEFAULT_SELECT_COLOR);
  const [textInputColor, setTextInputColor] = useState(DEFAULT_TEXT_INPUT_COLOR);
  const [values, setValues] = useState<Record<number, string>>({});

  const { elements, errors } = useMemo(() => parseElements(rawText), [rawText]);

  const handleValueChange = (lineIndex: number, value: string) => {
    setValues((current) => ({ ...current, [lineIndex]: value }));
  };

  const handleMoveElement = (sourceLineIndex: number, targetRow: number, targetCol: number) => {
    setRawText((currentText) => applyMove(currentText, sourceLineIndex, targetRow, targetCol));
  };

  return {
    rawText,
    setRawText,
    selectColor,
    setSelectColor,
    textInputColor,
    setTextInputColor,
    values,
    elements,
    errors,
    handleValueChange,
    handleMoveElement,
  };
};
