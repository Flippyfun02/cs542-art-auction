import {
  createTheme,
  rem,
  type CSSVariablesResolver,
  type MantineColorsTuple,
  Anchor,
  Badge,
  Button,
  Card,
  Chip,
  Drawer,
  Input,
  MultiSelect,
  Pill,
  Popover,
  RangeSlider,
  Select,
  Slider,
  TextInput,
  Title,
  NumberInput,
} from '@mantine/core';
import classes from './theme.module.css';

/** Brand ramp built from #482728 / #7E4E60 / #B287A3. Index 6 is the primary. */
const plum: MantineColorsTuple = [
  '#F8F0F4',
  '#EDDDE6',
  '#DDC2D2',
  '#C7A0B8',
  '#B287A3', // brand light
  '#996B85',
  '#7E4E60', // brand (primary)
  '#6C414D',
  '#5A343B',
  '#482728', // brand dark (text ink)
];

/** Neutrals with a faint plum undertone so grays sit well with the brand. */
const ink: MantineColorsTuple = [
  '#F9F7F8',
  '#EFEBED',
  '#E0D9DD',
  '#C3BAC0',
  '#9D939A',
  '#766B73',
  '#5A4F57',
  '#41383E',
  '#2D2429',
  '#1E1519',
];

const HEADING_FONT =
  '"Instrument Serif", Georgia, "Times New Roman", serif';
const BODY_FONT =
  '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

export const theme = createTheme({
  colors: { plum, ink },
  primaryColor: 'plum',
  primaryShade: { light: 6, dark: 5 },
  autoContrast: true, // picks white or dark text per background
  luminanceThreshold: 0.35,
  black: plum[9],
  white: '#FFFFFF',

  fontFamily: BODY_FONT,
  headings: {
    fontFamily: HEADING_FONT,
    // Instrument Serif ships a single weight (400). Asking for bolder
    // makes the browser fake it, so keep headings at 400 and scale up size.
    fontWeight: '400',
    sizes: {
      h1: { fontSize: rem(72), lineHeight: '1', fontWeight: '400' },
      h2: { fontSize: rem(48), lineHeight: '1.05', fontWeight: '400' },
      h3: { fontSize: rem(32), lineHeight: '1.15', fontWeight: '400' },
      h4: { fontSize: rem(24), lineHeight: '1.2', fontWeight: '400' },
      h5: { fontSize: rem(20), lineHeight: '1.25', fontWeight: '400' },
      h6: { fontSize: rem(16), lineHeight: '1.3', fontWeight: '400' },
    },
  },

  // Rounded throughout
  defaultRadius: 'md',
  radius: {
    xs: rem(6),
    sm: rem(10),
    md: rem(14),
    lg: rem(20),
    xl: rem(28),
  },

  // Soft, cool-toned shadows
  shadows: {
    xs: '0 1px 2px rgba(20, 23, 29, 0.05)',
    sm: '0 2px 6px rgba(20, 23, 29, 0.06)',
    md: '0 8px 24px -8px rgba(20, 23, 29, 0.18)',
    lg: '0 16px 40px -12px rgba(20, 23, 29, 0.22)',
    xl: '0 28px 60px -16px rgba(20, 23, 29, 0.28)',
  },

  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(20),
    lg: rem(32),
    xl: rem(48),
  },

  // Reused by card / filter components later
  other: {
    page: '#FAF8F9', // near-white with a faint plum tint
    mat: '#FFFFFF', // the mount around each artwork
    hairline: ink[2],
    label: ink[5],
  },

  focusRing: 'auto',
  cursorType: 'pointer',

  components: {
    Title: Title.extend({
      styles: { root: { letterSpacing: '-0.01em', fontWeight: 400 } },
    }),

    Anchor: Anchor.extend({
      defaultProps: { underline: 'hover' },
    }),
    NumberInput: NumberInput.extend({
      classNames: { label: classes.fieldLabel },
    }),

    // Plum buttons that deepen on hover
    Button: Button.extend({
      defaultProps: { radius: 'xl', fw: 600 },
      classNames: { root: classes.button },
      // Button states, by variant:
      //  - filled:  dark plum, light text (slightly lighter on hover)
      //  - light:   the "selected" look: light plum fill, dark text
      //  - others:  transparent/white at rest, dark plum + light text on hover
      vars: (_theme, props) => {
        if (props.color && props.color !== 'plum') return { root: {} };
        const variant = props.variant ?? 'filled';

        if (variant === 'filled') {
          return {
            root: {
              '--button-bg': plum[9],
              '--button-hover': plum[8],
              '--button-color': '#FFFFFF',
              '--button-hover-color': '#FFFFFF',
            },
          };
        }
        if (variant === 'light') {
          return {
            root: {
              '--button-bg': plum[2],
              '--button-hover': plum[3],
              '--button-color': plum[9],
              '--button-hover-color': plum[9],
            },
          };
        }
        // default, outline, subtle, transparent
        return {
          root: {
            '--button-hover': plum[9],
            '--button-hover-color': '#FFFFFF',
          },
        };
      },
    }),

    // Filled white fields with a rounded border and plum focus ring
    Input: Input.extend({
      defaultProps: { variant: 'default', radius: 'md' },
      classNames: { input: classes.input, section: classes.inputSection },
    }),
    TextInput: TextInput.extend({
      classNames: { label: classes.fieldLabel },
    }),
    Select: Select.extend({
      defaultProps: { checkIconPosition: 'right', withScrollArea: true },
      classNames: { label: classes.fieldLabel, option: classes.option },
    }),
    MultiSelect: MultiSelect.extend({
      defaultProps: { checkIconPosition: 'right' },
      classNames: { label: classes.fieldLabel, option: classes.option },
    }),

    Popover: Popover.extend({
      defaultProps: { shadow: 'lg', radius: 'lg', withArrow: false },
      classNames: { dropdown: classes.dropdown },
    }),
    Drawer: Drawer.extend({
      defaultProps: { radius: 'lg' },
    }),

    // The mat around each artwork
    Card: Card.extend({
      defaultProps: { radius: 'lg', padding: 'sm', withBorder: true },
      classNames: { root: classes.card },
    }),

    // Active filter chips and metadata tags
    Pill: Pill.extend({
      defaultProps: { radius: 'xl' },
      classNames: { root: classes.pill },
    }),
    Badge: Badge.extend({
      defaultProps: { radius: 'xl', variant: 'light', color: 'ink' },
      styles: { root: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 } },
    }),
    Chip: Chip.extend({
      defaultProps: { radius: 'xl', variant: 'outline', color: 'plum' },
    }),

    Slider: Slider.extend({
      defaultProps: { color: 'plum', size: 'sm', radius: 'xl' },
    }),
    RangeSlider: RangeSlider.extend({
      defaultProps: { color: 'plum', size: 'sm', radius: 'xl' },
    }),
  },
});

export const cssVariablesResolver: CSSVariablesResolver = (t) => ({
  variables: {},
  light: {
    '--mantine-color-body': t.other.page,
    '--mantine-color-text': plum[9],
    '--mantine-color-dimmed': ink[5],
    '--mantine-color-default-border': ink[2],
    '--mantine-color-default-hover': ink[0],
    '--mantine-color-anchor': plum[7],
  },
  dark: {},
});