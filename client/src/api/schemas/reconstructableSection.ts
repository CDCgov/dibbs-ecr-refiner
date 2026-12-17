
/**
 * These sections support the "reconstruct" narrative action.
 *
 * The below constant list represents the sections that are enabled, as identified by their LOINC code.
 * Make sure to update unit tests to ensure only certain sections are reconstructable.
 */
export type ReconstructableSection = typeof ReconstructableSection[keyof typeof ReconstructableSection];


export const ReconstructableSection = {
  '30954-2': '30954-2',
  '11450-4': '11450-4',
  '11369-6': '11369-6',
  '29549-3': '29549-3',
  '10160-0': '10160-0',
  '42346-7': '42346-7',
  '18776-5': '18776-5',
  '11348-0': '11348-0',
  '11535-2': '11535-2',
  '46241-6': '46241-6',
  '8716-3': '8716-3',
} as const;
