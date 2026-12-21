
/**
 * Enum class to type the uncoded data actions possible for the frontend.
 */
export const UncodedDataLabelsValue = {
  keep: 'Keep',
  remove: 'Remove',
} as const;
export type UncodedDataLabels = globalThis.Partial<typeof UncodedDataLabelsValue>;
