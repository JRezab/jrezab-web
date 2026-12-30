<script setup lang="ts">
// jazyk stránky, odkazy na druhou verzi pro vyhledávače
const head = useLocaleHead()
useHead(() => ({ htmlAttrs: { lang: head.value.htmlAttrs.lang }, link: head.value.link, meta: head.value.meta }))
</script>

<template>
  <UApp>
    <!-- stálý klíč: při změně jazyka se jen vymění texty, displej běží dál -->
    <NuxtPage page-key="stranka" />
  </UApp>
</template>
