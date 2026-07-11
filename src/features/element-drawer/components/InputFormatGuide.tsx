import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const LINE_FORMAT = 'rowNumber;columnNumber;inputLabel;inputType;inputOptions';

const FORMAT_HINTS = [
  'inputType: SELECT | TEXT_INPUT',
  'SELECT options: comma-separated',
  'TEXT_INPUT options: placeholder',
  'Coordinates: any integers',
];

export default function InputFormatGuide() {
  return (
    <Box sx={{ mb: 2.5 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        One element per line, fields separated by «;»:
      </Typography>
      <Box
        sx={(theme) => ({
          display: 'inline-block',
          maxWidth: '100%',
          overflowWrap: 'anywhere',
          fontFamily: 'monospace',
          fontSize: 13,
          px: 1.5,
          py: 0.75,
          borderRadius: 1.5,
          backgroundColor: alpha(theme.palette.grey[400], 0.14),
        })}
      >
        {LINE_FORMAT}
      </Box>
      <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap', rowGap: 1 }}>
        {FORMAT_HINTS.map((hint) => (
          <Chip key={hint} size="small" variant="outlined" label={hint} />
        ))}
      </Stack>
    </Box>
  );
}
