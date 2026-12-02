
/**
 * Section LOINCs whose content the Refiner handles as narrative only.
 *
 * The UI disables entry refinement for these sections. The Refiner retains
 * or removes their narrative according to configuration. Each LOINC listed
 * here has an empty Refiner rule lookup. Other catalog sections with an
 * empty lookup must be listed here unless section processing is disabled.
 */
export type NarrativeOnlySection = typeof NarrativeOnlySection[keyof typeof NarrativeOnlySection];


export const NarrativeOnlySection = {
  '10154-3': '10154-3',
  '29299-5': '29299-5',
  '10164-2': '10164-2',
  '10187-3': '10187-3',
} as const;
