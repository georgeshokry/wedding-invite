<script setup lang="ts">
import { wedding } from '../config/wedding'
import { useLocale } from '../composables/useLocale'
import { detailPhotoStyle } from '../lib/coverPhoto'
import { formatWeddingDate, formatWeddingTime, weddingMapsUrl, type WeddingDetails } from '../lib/settings'

const props = defineProps<{
  details: WeddingDetails
  photoSrc: string
}>()

const { locale, tx } = useLocale()
</script>

<template>
  <section class="paper animate-rise overflow-hidden rounded-[2rem]">
    <div
      class="detail-photo h-[min(22rem,62svh)] w-full sm:h-[30rem] lg:h-[36rem]"
      :style="detailPhotoStyle(props.photoSrc)"
      role="img"
      :aria-label="wedding.detailPhoto.alt[locale]"
    />
    <div class="grid gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6">
      <div>
        <p class="text-xs tracking-[0.25em] text-[#9a7340] uppercase"><span aria-hidden="true">📅 </span>{{ tx('when') }}</p>
        <p class="font-display mt-2 text-2xl">{{ formatWeddingDate(details.startsAt, locale) }}</p>
        <p class="mt-1 text-[#5b433c]">{{ formatWeddingTime(details.startsAt, locale) }}</p>
      </div>
      <div>
        <p class="text-xs tracking-[0.25em] text-[#9a7340] uppercase"><span aria-hidden="true">📍 </span>{{ tx('where') }}</p>
        <p class="font-display mt-2 text-2xl">{{ locale === 'ar' ? details.venueAr : details.venueEn }}</p>
        <p class="mt-1 text-[#5b433c]">{{ locale === 'ar' ? details.addressAr : details.addressEn }}</p>
        <a class="mt-2 inline-block text-sm text-wine underline transition-colors hover:text-[#5a2d38]" :href="weddingMapsUrl(details)" target="_blank" rel="noreferrer">
          <span aria-hidden="true">🗺️ </span>{{ tx('openMaps') }}
        </a>
      </div>
    </div>
  </section>
</template>
