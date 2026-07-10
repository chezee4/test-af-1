import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { GridElement } from '../../lib/types';

interface FormElementViewProps {
  element: GridElement;
  textColor: string;
  value: string;
  onValueChange: (value: string) => void;
}

// Colors every visible part of a MUI input so it stays legible on any background.
const contrastSx = (textColor: string) => ({
  '& .MuiInputBase-input': { color: textColor },
  '& .MuiInputBase-input::placeholder': { color: textColor, opacity: 1, fontStyle: 'italic' },
  '& .MuiInputLabel-root': { color: textColor },
  '& .MuiInputLabel-root.Mui-focused': { color: textColor },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: textColor },
  // 4-class selectors: MUI's own hover/focus rules (3 classes) must not win and
  // repaint the outline black/primary on colored backgrounds.
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: textColor },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: textColor,
  },
  '& .MuiSvgIcon-root': { color: textColor },
});

export default function FormElementView({
  element,
  textColor,
  value,
  onValueChange,
}: FormElementViewProps) {
  if (element.type === 'SELECT') {
    return (
      <FormControl fullWidth size="small" sx={contrastSx(textColor)}>
        <InputLabel id={`select-label-${element.lineIndex}`}>{element.label}</InputLabel>
        <Select
          labelId={`select-label-${element.lineIndex}`}
          label={element.label}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
        >
          {element.options.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  return (
    <TextField
      fullWidth
      size="small"
      label={element.label}
      placeholder={element.placeholder}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      sx={contrastSx(textColor)}
    />
  );
}
