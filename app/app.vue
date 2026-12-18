<template>
  <div class="group flex min-h-dvh flex-col">
    <NuxtRouteAnnouncer />
    <SiteHeader />
    <main class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 md:py-10 group-has-data-round-movie:py-3! short:group-has-data-round-movie:py-2!">
      <NuxtPage />
    </main>
    <TmdbAttribution />
  </div>
</template>
