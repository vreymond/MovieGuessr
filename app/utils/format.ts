/** 12345 ms becomes "12,3 s": tie-breaks can be decided by tenths of a second. */
export const formatSeconds = (ms: number): string =>
  `${(ms / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`
