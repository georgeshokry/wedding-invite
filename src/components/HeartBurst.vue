<script setup lang="ts">
import { heartBurst } from '../lib/heartBurst'
</script>

<template>
  <span class="otp-glitter" aria-hidden="true">
    <i
      v-for="(heart, index) in heartBurst"
      :key="index"
      :style="{
        '--spark-x': heart.x,
        '--spark-y': heart.y,
        '--spark-delay': heart.delay,
        '--spark-size': heart.size,
        '--spark-color': heart.color,
      }"
    >
      <svg viewBox="0 0 24 24">
        <path d="M12 20.4S3.6 15.2 3.6 9.4C3.6 6.6 5.7 4.8 8.2 4.8c1.6 0 3 .8 3.8 2.1.8-1.3 2.2-2.1 3.8-2.1 2.5 0 4.6 1.8 4.6 4.6 0 5.8-8.4 11-8.4 11Z" />
      </svg>
    </i>
  </span>
</template>
