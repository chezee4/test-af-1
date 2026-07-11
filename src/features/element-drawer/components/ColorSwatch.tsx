import { alpha, styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface ColorSwatchProps {
  title: string;
  subtitle: string;
  value: string;
  onChange: (color: string) => void;
}

const HiddenColorInput = styled('input')({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  cursor: 'pointer',
  border: 0,
  padding: 0,
});

export default function ColorSwatch({ title, subtitle, value, onChange }: ColorSwatchProps) {
  return (
    <Box
      component="label"
      sx={(theme) => ({
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 1.75,
        flex: 1,
        minWidth: 0,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        px: 2,
        py: 1.5,
        cursor: 'pointer',
        backgroundColor: 'background.paper',
        transition: 'border-color 150ms ease, box-shadow 150ms ease',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}`,
        },
      })}
    >
      <Box
        sx={(theme) => ({
          width: 40,
          height: 40,
          flexShrink: 0,
          borderRadius: '50%',
          backgroundColor: value,
          boxShadow: `inset 0 0 0 2px ${alpha(theme.palette.grey[900], 0.12)}`,
          transition: 'background-color 240ms ease',
        })}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle2">{title}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap component="p">
          {subtitle} · {value.toUpperCase()}
        </Typography>
      </Box>
      <HiddenColorInput
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={title}
      />
    </Box>
  );
}
