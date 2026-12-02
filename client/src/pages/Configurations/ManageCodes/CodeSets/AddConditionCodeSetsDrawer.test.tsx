import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { AddConditionCodeSetsDrawer } from './AddConditionCodeSetsDrawer';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { IncludedCondition } from '../../../../api/schemas';
import { TestProviders } from '../../../../test-utils';

vi.mock('./ConditionCodeSet', () => ({
  ConditionCodeSet: ({
    conditionName,
    onAssociate,
    onDisassociate,
    highlight,
  }: {
    conditionName: string;
    onAssociate: () => void;
    onDisassociate: () => void;
    highlight?: React.ReactNode;
  }) => (
    <div>
      <span>{conditionName}</span>
      <button data-testid={`associate-${conditionName}`} onClick={onAssociate}>
        Add
      </button>
      <button
        data-testid={`disassociate-${conditionName}`}
        onClick={onDisassociate}
      >
        Remove
      </button>
      {highlight && <span data-testid="highlight">highlighted</span>}
    </div>
  ),
}));

vi.mock('../../../../hooks/useToast', () => ({
  useToast: () => vi.fn(),
}));

vi.mock('../../../../api/configurations/configurations', () => ({
  useAssociateConditionWithConfiguration: () => ({ mutate: vi.fn() }),
  useDisassociateConditionWithConfiguration: () => ({ mutate: vi.fn() }),
  getGetConfigurationQueryKey: vi.fn(),
}));

vi.mock('../../../../api/conditions/conditions', () => ({
  getGetConditionsByConfigurationQueryKey: vi.fn(),
}));

type DrawerProps = React.ComponentProps<typeof AddConditionCodeSetsDrawer>;

const mockConditions: IncludedCondition[] = [
  { id: '1', display_name: 'Asthma', associated: false },
  { id: '2', display_name: 'Diabetes', associated: true },
  { id: '3', display_name: 'Flu', associated: false },
].map((c) => ({
  ...c,
  canonical_url: '',
  version: '',
  reportable_condition_display_name: '',
  code_set_status: 'fully complete',
}));

function renderDrawer(props: DrawerProps) {
  return render(
    <TestProviders>
      <AddConditionCodeSetsDrawer {...props} />
    </TestProviders>
  );
}

describe('AddConditionCodeSetsDrawer', () => {
  const defaultProps: DrawerProps = {
    isOpen: true,
    onClose: vi.fn(),
    configurationId: 'my-config',
    conditions: mockConditions,
    reportable_condition_display_name: 'Diabetes',
    disabled: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders drawer and condition names', () => {
    renderDrawer(defaultProps);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      /Add condition code sets/
    );
    mockConditions.forEach(({ display_name }) => {
      expect(screen.getByText(display_name)).toBeInTheDocument();
    });
  });

  it('displays a lock tooltip next to only the primary condition code set', () => {
    renderDrawer(defaultProps);
    const primaryItem = screen
      .getAllByRole('listitem')
      .find((item) => item.textContent.includes('Diabetes'))!;
    expect(screen.getAllByTestId('lock-icon')).toHaveLength(1);
    expect(within(primaryItem).getByTestId('lock-icon')).toBeInTheDocument();
  });

  it('separates associated and unassociated conditions into distinct lists', () => {
    renderDrawer(defaultProps);

    const associatedSection = screen
      .getByRole('heading', { name: /added to this configuration/i })
      .closest('section')!;
    const unAssociatedSection = screen
      .getByRole('heading', { name: /available conditions/i })
      .closest('section')!;

    // asserts for the top section listing the associated/selected conditions
    expect(
      within(associatedSection).queryByText('Diabetes')
    ).toBeInTheDocument();
    expect(
      within(associatedSection).queryByText('Asthma')
    ).not.toBeInTheDocument();
    expect(
      within(associatedSection).queryByText('Flu')
    ).not.toBeInTheDocument();

    // asserts for the lower section listing the unassociated/unselected conditions
    expect(
      within(unAssociatedSection).queryByText('Diabetes')
    ).not.toBeInTheDocument();
    expect(
      within(unAssociatedSection).queryByText('Asthma')
    ).toBeInTheDocument();
    expect(within(unAssociatedSection).queryByText('Flu')).toBeInTheDocument();
  });

  it('triggers onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    renderDrawer(defaultProps);
    await user.click(screen.getByRole('button', { name: /close drawer/i }));
    expect(defaultProps.onClose).toHaveBeenCalledOnce();
  });

  it('filters conditions when searching', async () => {
    const user = userEvent.setup();
    renderDrawer(defaultProps);
    await user.type(screen.getByRole('searchbox'), 'Flu');
    expect(screen.getByText('Flu')).toBeInTheDocument();
    expect(screen.queryByText('Asthma')).not.toBeInTheDocument();
    expect(screen.queryByText('Diabetes')).not.toBeInTheDocument();
  });

  it('keeps both header but leaves a section empty when only one section matches search', async () => {
    renderDrawer(defaultProps);
    const user = userEvent.setup();

    await user.type(screen.getByRole('searchbox'), 'Diabetes');

    const associatedSection = screen
      .getByRole('heading', { name: /added to this configuration/i })
      .closest('section')!;
    const unAssociatedSection = screen
      .getByRole('heading', { name: /available conditions/i })
      .closest('section')!;

    expect(associatedSection).toBeInTheDocument();
    expect(unAssociatedSection).toBeInTheDocument();
    expect(within(associatedSection).getByText('Diabetes')).toBeInTheDocument();
    expect(within(unAssociatedSection).queryAllByRole('listitem')).toHaveLength(
      0
    );
    expect(
      screen.queryByText(/no matching conditions found/i)
    ).not.toBeInTheDocument();
  });

  it('hides section headers and shows empty state when no conditions match search', async () => {
    const user = userEvent.setup();
    renderDrawer(defaultProps);

    await user.type(screen.getByRole('searchbox'), 'FakeCondition');

    expect(
      screen.getByText(/No matching conditions found\./)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /added to this configuration/ })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /available conditions/ })
    ).not.toBeInTheDocument();
  });
});
