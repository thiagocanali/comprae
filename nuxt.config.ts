export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  modules: ['@nuxtjs/tailwindcss'],
  app: {
    head: {
      title: 'Compraê — Compre melhor. Gaste consciente.',
      meta: [
        { name: 'description', content: 'Planeje suas compras, acompanhe seu carrinho e cuide do orçamento da família.' },
        { name: 'theme-color', content: '#16845b' }
      ],
      htmlAttrs: { lang: 'pt-BR' }
    }
  },
  typescript: { strict: true, typeCheck: true }
})
