import { useState } from 'react';
import { Drawer } from './Drawer';

import { highlightMatches } from '../../../../utils';
import { IncludedCondition } from '../../../../api/schemas';
import { TesLink } from '../../TesLink';
import { ConditionCodeSetListItem } from './ConditionCodeSetListItem';
import { useModalContext } from '@components/Modal/ModalContext';

interface AddConditionCodeSetsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conditions: IncludedCondition[];
  configurationId: string;
  reportable_condition_display_name: string;
  disabled: boolean;
}

export function AddConditionCodeSetsDrawer({
  isOpen,
  onClose,
  configurationId,
  conditions,
  reportable_condition_display_name,
  disabled,
}: AddConditionCodeSetsDrawerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { isModalOpen } = useModalContext();

  const effectiveHoveredId = isModalOpen ? null : hoveredId;

  // Search and highlight logic
  const filteredConditions = searchTerm
    ? conditions.filter((cond) =>
        cond.display_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : conditions;

  const associatedConditions = filteredConditions.filter(
    (cond) => cond.associated
  );
  const unassociatedConditions = filteredConditions.filter(
    (cond) => !cond.associated
  );

  return (
    <Drawer
      title="Add condition code sets"
      subtitle={
        <p className="pt-2">
          Codes relevant to each condition are grouped together. These code sets
          are derived from the <TesLink />
        </p>
      }
      isOpen={isOpen}
      searchPlaceholder="Search by condition name"
      onSearch={setSearchTerm}
      onClose={onClose}
      drawerWidth="35%"
    >
      <div className="flex h-full flex-col overflow-y-auto">
        {filteredConditions.length === 0 ? (
          <p className="px-4 py-6 text-sm text-gray-500">
            No matching conditions found.
          </p>
        ) : (
          <>
            <section>
              <h3 className="px-4 pt-3 pb-2 text-xs font-semibold text-gray-500 uppercase">
                ADDED TO THIS CONFIGURATION
              </h3>
              <ol>{renderConditionItems(associatedConditions)}</ol>
            </section>

            <section className="mt-2">
              <h3 className="px-4 pt-3 pb-2 text-xs font-semibold text-gray-500 uppercase">
                AVAILABLE CONDITIONS
              </h3>
              <ol>{renderConditionItems(unassociatedConditions)}</ol>
            </section>
          </>
        )}
      </div>
    </Drawer>
  );

  function renderConditionItems(items: IncludedCondition[]) {
    return items.map((condition: IncludedCondition, i: number) => {
      const highlight = searchTerm
        ? highlightMatches(
            condition.display_name,
            [
              {
                indices: [
                  [
                    condition.display_name
                      .toLowerCase()
                      .indexOf(searchTerm.toLowerCase()),
                    condition.display_name
                      .toLowerCase()
                      .indexOf(searchTerm.toLowerCase()) +
                      searchTerm.length -
                      1,
                  ],
                ],
                key: 'display_name',
                value: condition.display_name,
              },
            ],
            'display_name'
          )
        : undefined;
      const key = condition.id
        ? condition.id
        : `${condition.display_name}-${i}`;
      return (
        <ConditionCodeSetListItem
          key={key}
          showHiddenElements={effectiveHoveredId === condition.id}
          onMouseEnter={() => setHoveredId(condition.id)}
          onMouseLeave={() => setHoveredId(null)}
          onFocus={() => setHoveredId(condition.id)}
          condition={condition}
          configurationId={configurationId}
          highlight={highlight}
          reportableConditionDisplayName={reportable_condition_display_name}
          disabled={disabled}
        />
      );
    });
  }
}
