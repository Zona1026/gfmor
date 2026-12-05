<template>
  <main class="maintenance-page" aria-label="系統升級中，暫停服務，請稍後再試">
    <img :src="maintenanceImage" alt="系統升級中" />
  </main>
</template>

<script setup>
import maintenanceImage from '../assets/maintenance.jpg';
</script>

<style scoped>
.maintenance-page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  background: #fff;
}

.maintenance-page img {
  display: block;
  width: 100%;
  max-width: 1408px;
  max-height: 100vh;
  max-height: 100dvh;
  object-fit: contain;
}
</style>
