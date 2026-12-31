<script setup lang="ts">
// Přepnutí jazyka nechá stránku na stejném místě.
definePageMeta({ scrollToTop: false })

const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const other = computed(() => locales.value.find(l => l.code !== locale.value)!)

useSeoMeta({
  title: () => t('meta.title'),
  description: () => t('meta.description'),
  ogTitle: () => t('meta.title'),
  ogDescription: () => t('meta.description'),
  ogType: 'website'
})

// Pro vyhledávače: čí to je stránka, i se jménem bez háčků.
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': 'https://jrezab.cz/#web', 'url': 'https://jrezab.cz/', 'name': 'Jiří Řežáb', 'alternateName': 'jrezab.cz', 'about': { '@id': 'https://jrezab.cz/#ja' } },
        { '@type': 'Person', '@id': 'https://jrezab.cz/#ja', 'url': 'https://jrezab.cz/', 'name': 'Jiří Řežáb', 'alternateName': 'Jiri Rezab', 'description': t('meta.description'), 'sameAs': ['https://github.com/JRezab'] }
      ]
    })
  }]
})

const display = useTemplateRef('display')
const scene = ref('uvod')
const act = (id: string, action = '') => display.value?.act(id, action)

const playing = ref(true)
function play() { playing.value = !playing.value; act('hudba', playing.value ? 'play' : 'pause') }

const open = ref(false)
function unlock() { open.value = !open.value; act('poznamky', open.value ? 'open' : 'lock') }

// ---------- která scéna je vidět ----------
useHead({ htmlAttrs: { 'data-scene': scene } })

onMounted(() => {
  const wide = matchMedia('(min-width: 64rem)')
  let seen: IntersectionObserver
  const observe = () => {
    seen?.disconnect()
    // rozhoduje čára uprostřed textu; na mobilu je nahoře panel s displejem
    seen = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) scene.value = (e.target as HTMLElement).dataset.scene!
    }, { rootMargin: wide.matches ? '-50% 0px -50% 0px' : '-70% 0px -30% 0px' })
    document.querySelectorAll('section[data-scene]').forEach(el => seen.observe(el))
  }
  observe()
  wide.addEventListener('change', observe)
  onBeforeUnmount(() => { seen.disconnect(); wide.removeEventListener('change', observe) })
})

const others = [
  { id: 'zoliky', made: 'React, Firestore', host: 'underscore.jrezab.cz' },
  { id: 'qr', made: 'Nuxt', host: 'qr.jrezab.cz' }
]
</script>

<template>
  <div>
    <header class="absolute inset-x-0 top-0 z-30 flex h-12 items-center justify-between px-(--gutter) lg:h-18">
      <span class="font-semibold max-[22rem]:hidden">jrezab.cz</span>
      <nav class="ml-auto flex items-center gap-4 sm:gap-6" :aria-label="t('nav.label')">
        <a class="odkaz" href="#hra">{{ t('nav.projects') }}</a>
        <a class="odkaz" href="#kontakt">{{ t('nav.contact') }}</a>
        <a class="-m-1.5 p-1.5" rel="me" href="https://github.com/JRezab" aria-label="GitHub"><UIcon name="i-lucide-github" class="block size-5.5" /></a>
        <NuxtLink class="odkaz" :to="switchLocalePath(other.code)" :lang="other.code" :hreflang="other.code" :aria-label="other.name">
          <span class="sm:hidden">{{ other.code.toUpperCase() }}</span><span class="max-sm:hidden">{{ other.name }}</span>
        </NuxtLink>
      </nav>
    </header>

    <main class="relative">
      <div class="displej">
        <DotDisplay ref="display" :scene="scene" />
      </div>

      <section id="uvod" data-scene="uvod" class="uvod">
        <h1 class="jmeno"><span class="nadpis sr-only">Jiří Řežáb</span></h1>
        <p class="max-w-[24ch] text-[clamp(1.6rem,2.5vw,2.75rem)] leading-[1.2] font-semibold text-balance">
          {{ t('uvod.text') }}
        </p>
        <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <UButton to="#kontakt">{{ t('uvod.write') }}</UButton>
          <a class="odkaz" href="#hra">{{ t('uvod.work') }}</a>
        </div>
      </section>

      <ProjectSection id="hra" title="Pixel Roguelite" :shape="2" made="Godot, GDScript" :state="t('hra.state')">
        <p>
          {{ t('hra.text') }}
        </p>
        <template #actions>
          <UButton @click="act('hra', 'slash')">{{ t('hra.slash') }}</UButton>
        </template>
      </ProjectSection>

      <ProjectSection id="gamella" title="GAMELLA Interiéry" made="Python, Jinja2, HTML" :state="t('gamella.state')">
        <p>
          {{ t('gamella.text') }}
        </p>
        <template #actions>
          <UButton @click="act('gamella')">{{ t('gamella.tiles') }}</UButton>
          <a class="odkaz" href="https://www.gamellainteriery.cz">gamellainteriery.cz</a>
        </template>
      </ProjectSection>

      <ProjectSection id="hudba" title="Všudo&shy;muziko&shy;čorkonátor" made="Nuxt, Nuxt UI, Postgres, Tauri" :state="t('hudba.state')">
        <p>
          {{ t('hudba.text') }}
        </p>
        <template #actions>
          <UButton :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'" @click="play">
            {{ playing ? t('hudba.pause') : t('hudba.play') }}
          </UButton>
        </template>
      </ProjectSection>

      <ProjectSection id="hunt" title="Hunt Towers" made="C#, .NET 10, WinForms" :state="t('hunt.state')">
        <p>
          {{ t('hunt.text') }}
        </p>
        <template #actions>
          <UButton @click="act('hunt', 'map')">{{ t('hunt.map') }}</UButton>
          <a class="odkaz" href="https://github.com/JRezab/hunt-towers">{{ t('hunt.code') }}</a>
        </template>
      </ProjectSection>

      <ProjectSection id="poznamky" :title="t('poznamky.title')" made="Kotlin, Jetpack Compose" :state="t('poznamky.state')">
        <p>
          {{ t('poznamky.text') }}
        </p>
        <template #actions>
          <UButton @click="unlock">{{ open ? t('poznamky.lock') : t('poznamky.unlock') }}</UButton>
        </template>
      </ProjectSection>

      <section id="dalsi" data-scene="dalsi" class="sekce" aria-labelledby="dalsi-nadpis">
        <h2 id="dalsi-nadpis" class="nadpis velky">{{ t('dalsi.title') }}</h2>
        <ul class="mt-8 max-w-[30em] divide-y-2 divide-(--ink)/25">
          <li v-for="o in others" :key="o.id" class="py-4 first:pt-0">
            <h3 class="text-[1.15em] font-semibold">{{ t(`dalsi.${o.id}.name`) }}</h3>
            <p class="mt-1 text-pretty">{{ t(`dalsi.${o.id}.text`) }}</p>
            <p class="mt-1 text-[.9em]">{{ o.made }}</p>
            <a v-if="o.host" class="odkaz mt-2 inline-block" :href="`https://${o.host}`">{{ o.host }}</a>
          </li>
        </ul>
      </section>

      <section id="kontakt" data-scene="kontakt" class="sekce" aria-labelledby="kontakt-nadpis">
        <h2 id="kontakt-nadpis" class="nadpis velky">{{ t('kontakt.title') }}</h2>
        <p class="mt-5 max-w-[30em] text-pretty">{{ t('kontakt.text') }}</p>
        <ContactForm @sent="act('kontakt', 'send')" @again="act('kontakt', 'again')" />
      </section>
    </main>

    <footer class="relative z-10 px-(--gutter) pb-8 text-base">
      <p>© Jiří Řežáb</p>
    </footer>
  </div>
</template>

<style>
.uvod, .sekce { position: relative; z-index: 10; padding-inline: var(--gutter); }
.uvod { padding-block: 1.5rem 5rem; }
.sekce { min-height: 72svh; padding-block: 3.5rem 7rem; scroll-margin-top: 44svh; }

@media (min-width: 64rem) {
  .uvod { min-height: 100svh; padding-block: max(5.5rem, calc((100svh - var(--cell) * 28) * .26)) 4rem; }
  .jmeno { height: calc(var(--cell) * 28); margin-bottom: calc(var(--cell) * 3.5); }
  .sekce { min-height: 100svh; width: 46vw; padding-right: 1rem; padding-block: 6rem; scroll-margin-top: 0; display: flex; flex-direction: column; justify-content: center; }
}
</style>
