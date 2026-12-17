import { Switch } from '@components/Switch';
import { Field } from '@components/Field';
import { Label } from '@components/Label';
import { useSectionUpdater } from './useSectionUpdater';
import { useSectionError } from './useSectionError';
import {
  ConfiguredSection,
  UncodedAction,
  UncodedDataLabelsValue,
} from '../../../../api/schemas';

interface UncodedSwitchProps {
  configurationId: string;
  currentSection: ConfiguredSection;
  disabled: boolean;
}

export function UncodedSwitch({
  configurationId,
  currentSection,
  disabled,
}: UncodedSwitchProps) {
  const updateSection = useSectionUpdater(configurationId);
  const { clearError } = useSectionError();

  const keepLabelText = UncodedDataLabelsValue.keep;
  const removeLabelText = UncodedDataLabelsValue.remove;
  const curSectionSetToKeep = currentSection.uncoded === UncodedAction.keep;

  return (
    <div className="flex justify-center">
      <Field className="flex flex-row items-center justify-end">
        <Label
          aria-label={
            curSectionSetToKeep
              ? // "Keep uncoded data for Admission Diagnosis section"
                `${keepLabelText} uncoded data for ${currentSection.display_name} section`
              : // "Remove uncoded data for Admission Diagnosis section"
                `${removeLabelText} uncoded data for ${currentSection.display_name} section`
          }
        >
          {curSectionSetToKeep ? (
            <span className="text-gray-cool-90">{keepLabelText}</span>
          ) : (
            <span className="text-gray-cool-90 italic">{removeLabelText}</span>
          )}
        </Label>
        <Switch
          variant="blue"
          disabled={disabled}
          checked={curSectionSetToKeep}
          onChange={(checked) => {
            clearError();
            updateSection(currentSection, {
              uncoded: checked ? UncodedAction.keep : UncodedAction.remove,
            });
          }}
        />
      </Field>
    </div>
  );
}
