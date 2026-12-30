export default defineAppConfig({
  ui: {
    button: {
      slots: { base: 'zub rounded-none font-semibold cursor-pointer transition-none active:translate-y-px' },
      variants: { size: { xl: { base: 'px-[1.3em] py-[.8em] text-[1em] gap-[.5em]' }, lg: { base: 'px-4 py-2.5 text-base' } } },
      defaultVariants: { size: 'xl' }
    },
    input: { slots: { root: 'w-full', base: 'pole' }, defaultVariants: { size: 'xl', variant: 'none' } },
    textarea: { slots: { root: 'w-full', base: 'pole' }, defaultVariants: { size: 'xl', variant: 'none' } },
    formField: {
      slots: { label: 'font-semibold text-base text-(--ink)', error: 'mt-2 text-(--ink) font-semibold' }
    }
  }
})
