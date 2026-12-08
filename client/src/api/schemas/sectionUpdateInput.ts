import type { NarrativeAction } from './narrativeAction';
import type { SectionAction } from './sectionAction';
import type { UncodedAction } from './uncodedAction';

/**
 * Input model for updating a section's processing instructions.
 */
export interface SectionUpdateInput {
  include?: boolean | null;
  narrative?: NarrativeAction | null;
  action?: SectionAction | null;
  uncoded?: UncodedAction | null;
  display_name?: string | null;
  current_code: string;
  new_code?: string | null;
}
