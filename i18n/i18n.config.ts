export default defineI18nConfig(() => ({
  // Jednopísmenné předložky a spojky (v, s, a, i…) nezůstanou na konci řádku, v textech stačí obyčejné mezery.
  postTranslation: text => typeof text === 'string' ? text.replace(/(?<=^|\s)(\p{L})\s/gu, '$1\u00A0') : text
}))
