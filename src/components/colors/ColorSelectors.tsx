import Stack from '@mui/material/Stack';
import ColorSwatch from './ColorSwatch';

interface ColorSelectorsProps {
  selectColor: string;
  textInputColor: string;
  onSelectColorChange: (color: string) => void;
  onTextInputColorChange: (color: string) => void;
}

export default function ColorSelectors({
  selectColor,
  textInputColor,
  onSelectColorChange,
  onTextInputColorChange,
}: ColorSelectorsProps) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
      <ColorSwatch
        title="Color Selector 1"
        subtitle="SELECT → diagonal neighbours"
        value={selectColor}
        onChange={onSelectColorChange}
      />
      <ColorSwatch
        title="Color Selector 2"
        subtitle="TEXT_INPUT → orthogonal neighbours"
        value={textInputColor}
        onChange={onTextInputColorChange}
      />
    </Stack>
  );
}
