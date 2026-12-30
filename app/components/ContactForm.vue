<script setup lang="ts">
const { t } = useI18n()
const emit = defineEmits<{ sent: [], again: [] }>()

const state = reactive({ name: '', email: '', message: '' })
const trap = ref('')
const sentTo = ref('')
const testMode = ref(false)
const failure = ref('')
const done = useTemplateRef('done')
let opened = 0
onMounted(() => { opened = Date.now() })

const validate = (v: Partial<typeof state>) => checkContact(v).map(e => ({ name: e.name, message: t(`kontakt.errors.${e.code}`, { max: LIMITS[e.name] }) }))

async function send() {
  failure.value = ''
  try {
    const r = await $fetch('/api/kontakt', { method: 'POST', body: { ...state, web: trap.value, after: Date.now() - opened } })
    testMode.value = r.test
    sentTo.value = state.email.trim()
    emit('sent')
    await nextTick()
    done.value?.focus()
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode
    failure.value = t(code === 429 ? 'kontakt.errors.tooMany' : 'kontakt.errors.failed')
  }
}

function again() {
  sentTo.value = ''
  state.message = ''
  opened = Date.now()
  emit('again')
}
</script>

<template>
  <div v-if="sentTo" ref="done" tabindex="-1" class="mt-8 max-w-[30em] space-y-4 outline-none" role="status">
    <p v-if="testMode" class="text-2xl font-semibold">{{ t('kontakt.test') }}</p>
    <template v-else>
      <p class="text-2xl font-semibold">{{ t('kontakt.sent') }}</p>
      <i18n-t keypath="kontakt.reply" tag="p">
        <template #email>
          <span class="font-semibold break-all">{{ sentTo }}</span>
        </template>
      </i18n-t>
    </template>
    <UButton @click="again">{{ t('kontakt.again') }}</UButton>
  </div>

  <UForm v-else :state="state" :validate="validate" :validate-on="['blur', 'change']" class="mt-8 max-w-[30em] space-y-5" @submit="send">
    <div class="grid gap-5 sm:grid-cols-2">
      <UFormField :label="t('kontakt.name')" name="name">
        <UInput v-model="state.name" autocomplete="name" :maxlength="LIMITS.name" />
      </UFormField>
      <UFormField :label="t('kontakt.email')" name="email">
        <UInput v-model="state.email" type="email" autocomplete="email" inputmode="email" :maxlength="LIMITS.email" />
      </UFormField>
    </div>
    <UFormField :label="t('kontakt.message')" name="message">
      <UTextarea v-model="state.message" :rows="5" autoresize :maxrows="12" :maxlength="LIMITS.message" />
    </UFormField>
    <div class="sr-only" aria-hidden="true">
      <label>Web <input v-model="trap" name="web" tabindex="-1" autocomplete="off"></label>
    </div>
    <p v-if="failure" role="alert" class="font-semibold">{{ failure }}</p>
    <UButton type="submit" loading-auto>{{ t('kontakt.send') }}</UButton>
  </UForm>
</template>
