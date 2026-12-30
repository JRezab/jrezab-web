// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-06-30',
  modules: ['@nuxt/ui', '@nuxtjs/i18n'],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: false },
  // Barvy určuje právě zobrazený projekt, ne světlý/tmavý režim. Písma jsou z npm, nic se nestahuje z Googlu.
  ui: { colorMode: false, fonts: false },
  routeRules: { '/': { prerender: true }, '/en': { prerender: true } },
  i18n: {
    baseUrl: 'https://jrezab.cz',
    defaultLocale: 'cs',
    strategy: 'prefix_except_default',
    // Bez přesměrování podle prohlížeče: hodně Čechů ho má v angličtině. Jazyk určuje adresa a odkaz v hlavičce.
    detectBrowserLanguage: false,
    locales: [
      { code: 'cs', language: 'cs-CZ', name: 'Čeština', file: 'cs.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' }
    ]
  },
  runtimeConfig: {
    // NUXT_RESEND_API_KEY, NUXT_CONTACT_TO, NUXT_CONTACT_FROM (viz .env.example)
    resendApiKey: '',
    contactTo: '',
    contactFrom: 'jrezab.cz <no-reply@jrezab.cz>'
  },
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      noscript: [{ innerHTML: '<style>.jmeno{height:auto!important}.jmeno span{position:static!important;width:auto;height:auto;clip:auto;clip-path:none;font-size:14vw}</style>' }]
    }
  }
})
