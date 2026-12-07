import {
  alpha,
  createTheme,
  PaletteMode,
  PaletteOptions,
  Theme,
} from '@mui/material';

const baseTheme = createTheme();

// Semantic colours tuned to sit next to the pink primary. MUI's defaults
// (#f44336 red, #4caf50 green) clash with the rest of the palette.
const SEMANTIC_COLORS: PaletteOptions = {
  inputBorder: { main: '#9F9F9F' },
  success: { main: '#8bd450' },
  warning: { main: '#f5b83d' },
  error: { main: '#ff5a67' },
  info: { main: '#5fd0f3' },
};

const customColorsDark: PaletteOptions = {
  ...SEMANTIC_COLORS,
};

const customColorsLight: PaletteOptions = {
  ...SEMANTIC_COLORS,
};

const augmentedCustomColorsDark =
  Object.fromEntries(
    Object.entries(customColorsDark).map(
      ([name, color]) => [
        name,
        baseTheme.palette.augmentColor({
          color,
          name,
        }),
      ],
    ),
  );

const augmentedCustomColorsLight =
  Object.fromEntries(
    Object.entries(customColorsLight).map(
      ([name, color]) => [
        name,
        baseTheme.palette.augmentColor({
          color,
          name,
        }),
      ],
    ),
  );

const themeDark = createTheme({
  typography: {
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  },
  palette: {
    mode: 'dark',
    text: { primary: '#fff' },
    primary: { main: '#fb5ec7' },
    secondary: { main: '#5fd0f3' },
    background: {
      default: '#202020',
    },
    background_2: {
      default: '#404040',
      paper: '#40404080',
    },
    placeholder: { primary: '#9F9F9Fb3' },
    themeType: '#000',
    ...augmentedCustomColorsDark,
  },
});

const themeLight = createTheme({
  typography: {
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  },
  palette: {
    mode: 'light',
    text: { primary: '#fff' },
    primary: { main: '#fb5ec7' },
    secondary: { main: '#5fd0f3' },
    background: { default: '#202020' },
    background_2: { default: '#404040' },
    placeholder: { primary: '#9F9F9Fb3' },
    themeType: '#fff',
    ...augmentedCustomColorsLight,
  },
});

export const getTheme = (mode: PaletteMode) => {
  let theme =
    mode === 'dark' ? themeDark : themeLight;
  theme = createTheme(theme, {
    components: {
      // Tooltips should only be kept open by hovering the element they
      // are attached to — not by hovering the tooltip bubble itself.
      MuiTooltip: {
        defaultProps: {
          disableInteractive: true,
        },
      },
      // Text buttons tinted by their palette colour. Keeps the flat look the
      // app already uses while making hover/active states legible for every
      // colour variant (primary, error, warning, success, info).
      MuiButton: {
        styleOverrides: {
          root: ({
            ownerState,
            theme: t,
          }: {
            ownerState: {
              color?: string;
              variant?: string;
            };
            theme: Theme;
          }) => {
            // Contained buttons already have a filled background; tinting
            // their text would make them unreadable.
            if (
              ownerState.variant === 'contained'
            )
              return {};

            // `inherit` is the neutral variant: the button keeps whatever
            // colour its own styles set (e.g. white header links) and only
            // gets a subtle hover wash.
            const key =
              ownerState.color ?? 'primary';
            if (key === 'inherit') {
              return {
                '&&:hover': {
                  backgroundColor: alpha(
                    t.palette.text.primary,
                    0.08,
                  ),
                },
              };
            }

            const palette =
              key === 'default'
                ? null
                : (t.palette as any)[key];
            if (!palette?.main) return {};

            // `&&` keeps the text colour above MUI's generated variant rules
            // and above the global `button:hover` rule, which would otherwise
            // repaint every button pink on hover.
            return {
              '&&': { color: palette.main },
              '&&:hover': {
                color: palette.main,
                backgroundColor: alpha(
                  palette.main,
                  0.12,
                ),
              },
              '&:active': {
                backgroundColor: alpha(
                  palette.main,
                  0.2,
                ),
              },
              '&&.Mui-disabled': {
                color: alpha(palette.main, 0.4),
              },
            };
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color:
              theme?.palette?.placeholder
                ?.primary,
            '&.MuiInputLabel-shrink:not(.Mui-focused)':
              {
                color:
                  theme?.palette?.inputBorder
                    ?.main,
              },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            color:
              theme?.palette?.placeholder
                ?.primary,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-notchedOutline':
              {
                borderColor:
                  theme?.palette?.inputBorder
                    ?.main,
              },
            '&:hover .MuiOutlinedInput-notchedOutline':
              {
                borderColor:
                  theme?.palette?.primary?.main,
              },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline':
              {
                borderColor:
                  theme?.palette?.primary?.main,
              },
          },
          input: {
            '&::placeholder': {
              color:
                theme?.palette?.placeholder
                  ?.primary,
              opacity: 1,
            },
            '&:-webkit-autofill': {
              WebkitBoxShadow: `0 0 0px 1000px ${theme?.palette?.background_2?.default} inset`,
              WebkitTextFillColor:
                theme?.palette?.text?.primary,
            },
          },
        },
      },
      MuiInput: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-notchedOutline':
              {
                borderColor:
                  theme?.palette?.inputBorder
                    ?.main,
              },
            '&:hover .MuiOutlinedInput-notchedOutline':
              {
                borderColor:
                  theme?.palette?.primary?.main,
              },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline':
              {
                borderColor:
                  theme?.palette?.primary?.main,
              },
          },
          input: {
            '&::placeholder': {
              color:
                theme?.palette?.placeholder
                  ?.primary,
              opacity: 1,
            },
            '&:-webkit-autofill': {
              WebkitBoxShadow: `0 0 0px 1000px ${theme?.palette?.background_2?.default} inset`,
              WebkitTextFillColor:
                theme?.palette?.text?.primary,
            },
          },
        },
      },
    },
  });

  return theme;
};
