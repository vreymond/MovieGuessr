<template>
  <!-- The game is saved in the browser, so the server cannot render it. -->
  <ClientOnly>
    <GameSession />
  </ClientOnly>
</template>
