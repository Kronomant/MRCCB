import {
  createSystem,
  defaultConfig,
  defineConfig,
  defineRecipe,
  defineSlotRecipe
} from '@chakra-ui/react'
import {
  checkboxAnatomy,
  comboboxAnatomy,
  nativeSelectAnatomy,
  selectAnatomy
} from '@chakra-ui/react/anatomy'

const config = defineConfig({
  globalCss: {
    'input, textarea': { caretColor: 'blue.500' },
    '*': { scrollbarWidth: 'thin', scrollbarColor: 'var(--chakra-colors-border) transparent' },
    '::selection': { bg: 'blue.subtle', color: 'blue.fg' },
    ':focus-visible': { outline: '2px solid', outlineColor: 'blue.focusRing', outlineOffset: '2px' }
  },
  theme: {
    recipes: {
      input: defineRecipe({
        variants: { size: { sm: {} } },
        defaultVariants: { size: 'sm' },
        base: {
          fontSize: 'sm',
          borderRadius: 'md',
          _placeholder: { color: 'fg.muted', opacity: 1 }
        }
      }),
      button: defineRecipe({
        variants: { size: { sm: {} } },
        defaultVariants: { size: 'sm' },
        base: { fontSize: 'sm', px: '3', borderRadius: 'md' }
      })
    },
    slotRecipes: {
      nativeSelect: defineSlotRecipe({
        slots: nativeSelectAnatomy.keys(),
        variants: { size: { sm: {} } },
        defaultVariants: { size: 'sm' }
      }),
      select: defineSlotRecipe({
        slots: selectAnatomy.keys(),
        variants: { size: { sm: {} } },
        defaultVariants: { size: 'sm' },
        base: {
          root: { gap: '1' },
          trigger: { fontSize: 'sm' },
          label: { fontSize: 'sm', lineHeight: 'short', color: 'fg.muted' }
        }
      }),
      combobox: defineSlotRecipe({
        slots: comboboxAnatomy.keys(),
        variants: { size: { sm: {} } },
        defaultVariants: { size: 'sm' },
        base: {
          root: { gap: '1' },
          input: { fontSize: 'sm' },
          label: { fontSize: 'sm', lineHeight: 'short', color: 'fg.muted' }
        }
      }),
      checkbox: defineSlotRecipe({
        slots: checkboxAnatomy.keys(),
        base: { root: { minH: '8' }, label: { fontSize: 'sm' } }
      })
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: { value: 'var(--color-background)' },
          subtle: { value: 'var(--color-background-soft)' },
          muted: { value: 'var(--color-background-mute)' },
          panel: { value: 'var(--color-background)' } // Alias for panel backgrounds
        },
        fg: {
          DEFAULT: { value: 'var(--color-text)' },
          muted: { value: 'var(--ev-c-text-2)' },
          subtle: { value: 'var(--ev-c-text-3)' }
        }
      }
    }
  }
})

export const system = createSystem(defaultConfig, config)
