import {
    Badge,
    Button,
    Card,
    createTheme,
    type CSSVariablesResolver,
    Divider,
    type MantineColorsTuple,
    Paper,
    rem,
    Title,
} from '@mantine/core';


// Deep burgundy: primary. Shade 8 is the "true" color (#7a1f2b).
const oxblood: MantineColorsTuple = [
    '#fbf0f1', '#f2d9dc', '#e3b0b6', '#d3868f', '#c4626e',
    '#b84a58', '#a83a49', '#8e2d3b', '#7a1f2b', '#5e1620',
];

// Antique gold: accent for borders, badges, highlights.
const brass: MantineColorsTuple = [
    '#fbf7ea', '#f4ebcb', '#ebdb9f', '#e0c96f', '#d6b848',
    '#c9a62f', '#b5921f', '#97761a', '#7a5f17', '#5e4912',
];

// Warm "ink" neutrals replacing Mantine's cool gray, so dimmed text, borders,
// and default buttons all pick up the parchment tone.
const gray: MantineColorsTuple = [
    '#f7f4ee', '#ebe6dc', '#d9d2c4', '#c2b9a6', '#a99f89',
    '#8f8470', '#766c59', '#5c5445', '#413b30', '#2a261f',
];

const serif = '"Newsreader Variable", "Iowan Old Style", Georgia, serif';
const sans = '"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif';

export const theme = createTheme({
    colors: {oxblood, brass, gray},
    primaryColor: 'oxblood',
    primaryShade: {light: 8, dark: 5},
    autoContrast: true,
    black: '#2a261f',   // warm ink instead of pure black
    white: '#fffdf9',   // warm white for inputs and cards

    fontFamily: sans,
    fontFamilyMonospace: 'ui-monospace, "SF Mono", Menlo, monospace',
    headings: {
        fontFamily: serif,
        fontWeight: '600',
        sizes: {
            h1: {fontSize: rem(46), lineHeight: '1.1'},
            h2: {fontSize: rem(34), lineHeight: '1.15'},
            h3: {fontSize: rem(26), lineHeight: '1.2'},
            h4: {fontSize: rem(20), lineHeight: '1.3'},
            h5: {fontSize: rem(17), lineHeight: '1.35'},
            h6: {fontSize: rem(15), lineHeight: '1.4'},
        },
    },

    // Crisp corners, like frames
    defaultRadius: 'sm',
    radius: {xs: rem(2), sm: rem(4), md: rem(6), lg: rem(10), xl: rem(16)},

    // Soft, warm-tinted shadows (cool gray shadows look pasted onto a warm page)
    shadows: {
        xs: '0 1px 2px rgba(66, 48, 24, 0.08)',
        sm: '0 2px 6px rgba(66, 48, 24, 0.10)',
        md: '0 6px 18px rgba(66, 48, 24, 0.12)',
        lg: '0 12px 32px rgba(66, 48, 24, 0.14)',
        xl: '0 20px 48px rgba(66, 48, 24, 0.16)',
    },

    cursorType: 'pointer',
    respectReducedMotion: true,

    components: {
        Button: Button.extend({
            defaultProps: {fw: 500},
            styles: {root: {letterSpacing: '0.01em'}},
        }),
        Title: Title.extend({
            styles: {root: {letterSpacing: '-0.01em'}},
        }),
        Paper: Paper.extend({
            defaultProps: {radius: 'sm'},
        }),
        // Cards read as framed pieces: thin brass-tinted border
        Card: Card.extend({
            defaultProps: {radius: 'sm', withBorder: true},
            styles: {root: {borderColor: 'var(--mantine-color-brass-2)', backgroundColor: 'var(--mantine-color-white)'}},
        }),
        Badge: Badge.extend({
            defaultProps: {radius: 'xs', variant: 'light'},
            styles: {root: {textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600}},
        }),
        Divider: Divider.extend({
            styles: {root: {borderColor: 'var(--mantine-color-brass-2)'}},
        }),
        AppShell: {
            styles: {
                header: {
                    backgroundColor: 'var(--mantine-color-white)',
                    borderBottom: '1px solid var(--mantine-color-brass-3)',
                },
                navbar: {backgroundColor: 'var(--mantine-color-white)'},
            },
        },
    },
});

// Mantine's page background isn't part of createTheme, so set it here
export const cssVariablesResolver: CSSVariablesResolver = () => ({
    variables: {},
    light: {'--mantine-color-body': '#f8f3ea'}, // parchment
    dark: {},
});