import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Section from 'components/Section';
import ColorSelectors from './components/ColorSelectors';
import ElementGrid from './components/ElementGrid';
import InputFormatGuide from './components/InputFormatGuide';
import { useElementDrawer } from './hooks/useElementDrawer';

export default function ElementDrawer() {
  const {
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
  } = useElementDrawer();

  return (
    <Stack spacing={3}>
      <Section title="1 · Input">
        <InputFormatGuide />
        <TextField
          label="Element Drawer input"
          placeholder="1;2;First Name;TEXT_INPUT;Enter your first name"
          multiline
          fullWidth
          rows={6}
          value={rawText}
          onChange={(event) => setRawText(event.target.value)}
          slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: 14 } } }}
        />
        {errors.length > 0 && (
          <Alert severity="error" sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Invalid lines were skipped:
            </Typography>
            <Box component="ul" sx={{ pl: 2, m: 0 }}>
              {errors.map((error) => (
                <Typography variant="caption" component="li" key={error.lineIndex}>
                  Line {error.lineIndex + 1}: {error.message}
                </Typography>
              ))}
            </Box>
          </Alert>
        )}
      </Section>

      <Section
        title="2 · Highlight colors"
        hint="Neighbour coloring is recomputed live; overlapping influences are blended proportionally."
      >
        <ColorSelectors
          selectColor={selectColor}
          textInputColor={textInputColor}
          onSelectColorChange={setSelectColor}
          onTextInputColorChange={setTextInputColor}
        />
      </Section>

      <Section
        title="3 · Grid"
        hint="Drag an element by its ⠿ handle to any cell — the input strings update in real time; dropping onto an occupied cell swaps the two elements."
      >
        <ElementGrid
          elements={elements}
          selectColor={selectColor}
          textInputColor={textInputColor}
          values={values}
          onValueChange={handleValueChange}
          onMoveElement={handleMoveElement}
        />
      </Section>
    </Stack>
  );
}
