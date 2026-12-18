import type { WatchSource } from 'vue'

/**
 * Call it when a new screen replaces the previous one without a page change:
 * goes back to the top, and moves the focus so that screen readers follow.
 * The container needs `tabindex="-1"` to receive the focus.
 */
export function useScreenChange(source: WatchSource, container: Readonly<Ref<HTMLElement | null>>) {
  watch(source, async () => {
    await nextTick()
    window.scrollTo(0, 0)
    container.value?.focus({ preventScroll: true })
  })
}
