<template>
  <!-- Always at hand at the bottom of the screen, whatever the synopsis length. -->
  <div class="sticky bottom-0 bg-linear-to-t from-velvet from-90% to-transparent pt-6 pb-4 short:pt-3 short:pb-2">
    <div class="mx-auto flex max-w-md flex-col gap-3 short:max-w-none short:flex-row short:items-center short:*:flex-1">
      <slot />
    </div>
  </div>
</template>
