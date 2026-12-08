import { ConfiguredSection } from '../../../../api/schemas/configuredSection';
import { useToast } from '../../../../hooks/useToast';
import { useApiErrorFormatter } from '../../../../hooks/useErrorFormatter';
import {
  getGetConfigurationQueryKey,
  useUpdateSection,
} from '../../../../api/configurations/configurations';
import { useQueryClient } from '@tanstack/react-query';

export type SectionPatch = Partial<
  Pick<
    ConfiguredSection,
    'action' | 'include' | 'narrative' | 'code' | 'uncoded'
  >
>;

export function useSectionUpdater(configurationId: string) {
  const { mutate: updateSection } = useUpdateSection();
  const queryClient = useQueryClient();
  const formatError = useApiErrorFormatter();
  const showToast = useToast();

  return (currentSection: ConfiguredSection, patch: SectionPatch) => {
    updateSection(
      {
        configurationId,
        data: {
          action: patch.action ?? currentSection.action,
          current_code: patch.code ?? currentSection.code,
          include: patch.include ?? currentSection.include,
          narrative: patch.narrative ?? currentSection.narrative,
          uncoded: patch.uncoded ?? currentSection.uncoded,
        },
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getGetConfigurationQueryKey(configurationId),
          });
        },
        onError: (error) => {
          const errorDetail =
            formatError(error) || error.message || 'Unknown error';
          showToast({
            heading: 'Section failed to update',
            body: errorDetail,
            variant: 'error',
          });
        },
      }
    );
  };
}
