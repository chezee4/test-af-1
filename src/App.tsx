import { useCallback, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import theme from './theme';
import Section from './components/layout/Section';
import Instructions from './components/input/Instructions';
import ColorSelectors from './components/colors/ColorSelectors';
import ElementGrid from './components/grid/ElementGrid';
import { applyMove, parseElements } from './lib/parser';
import './styles.css';

const DEFAULT_SELECT_COLOR = '#FF0000';
const DEFAULT_TEXT_INPUT_COLOR = '#0000FF';

const DEFAULT_INPUT = [
  '1;1;First Name;TEXT_INPUT;Enter first name',
  '1;2;Country;SELECT;USA,Canada,UK',
  '2;1;Last Name;TEXT_INPUT;Enter last name',
  '2;3;Role;SELECT;Admin,User,Guest',
].join('\n');

export default function App() {
  const [rawText, setRawText] = useState(DEFAULT_INPUT);
  const [selectColor, setSelectColor] = useState(DEFAULT_SELECT_COLOR);
  const [textInputColor, setTextInputColor] = useState(DEFAULT_TEXT_INPUT_COLOR);
  const [values, setValues] = useState<Record<number, string>>({});

  const { elements, errors } = useMemo(() => parseElements(rawText), [rawText]);

  const handleValueChange = useCallback((lineIndex: number, value: string) => {
    setValues((current) => ({ ...current, [lineIndex]: value }));
  }, []);

  const handleMoveElement = useCallback(
    (sourceLineIndex: number, targetRow: number, targetCol: number) => {
      setRawText((currentText) => applyMove(currentText, sourceLineIndex, targetRow, targetCol));
    },
    []
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          <Stack spacing={3}>
            <Box>
              <Typography variant="h4" gutterBottom>
                Element Drawer
              </Typography>
              <Typography color="text.secondary">
                Describe form elements as strings and arrange them on an unbounded, interactive
                grid.
              </Typography>
            </Box>

            <Section title="1 · Input">
              <Instructions />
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
        </Container>
      </Box>
    </ThemeProvider>
  );
}
