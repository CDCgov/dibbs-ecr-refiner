import { afterEach, describe, it, expect, Mock } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { TestProviders } from '../../../test-utils';
import { ConfiguredSection } from '../../../api/schemas/configuredSection';
import userEvent from '@testing-library/user-event';
import { baseMockConfig, MOCK_CONFIG_DRAFT_ID } from '../test/fixtures';
import { CustomizeSections } from '.';
import { MemoryRouter, Routes, Route } from 'react-router';
import {
  useGetConfiguration,
  useUpdateSection,
} from '../../../api/configurations/configurations';

// Mock configurations request
vi.mock('../../../api/configurations/configurations', async () => {
  const actual = await vi.importActual<
    typeof import('../../../api/configurations/configurations')
  >('../../../api/configurations/configurations');
  return {
    ...actual,
    // pass-through, so a test can swap in a mutate spy
    useUpdateSection: vi.fn(actual.useUpdateSection),
    useGetConfiguration: vi.fn(() => ({
      data: {
        data: { ...baseMockConfig, section_processing: sections },
      },
    })),
  };
});

const sections: ConfiguredSection[] = [
  {
    display_name: 'History section',
    action: 'refine',
    include: true,
    code: 'hist',
    narrative: 'remove',
    versions: ['1.1', '3.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
  {
    display_name: 'Med section',
    action: 'refine',
    include: false,
    code: 'med',
    narrative: 'remove',
    versions: ['1.1', '3.1', '3.1.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
  {
    display_name: 'Immunizations section',
    action: 'retain',
    include: true,
    code: '11369-6',
    narrative: 'remove',
    versions: ['3.1', '3.1.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
  {
    display_name: 'Mock custom section',
    action: 'refine',
    include: true,
    code: 'mock-custom-section',
    narrative: 'retain',
    versions: [],
    section_type: 'custom',
    uncoded: 'remove',
  },
];

const sectionsWithDisabled: ConfiguredSection[] = [
  ...sections,
  {
    display_name: 'Disabled section',
    action: 'retain',
    include: true,
    code: '83910-0',
    narrative: 'retain',
    versions: ['3.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
];

const sectionsWithNarrativeOnly: ConfiguredSection[] = [
  ...sections,
  {
    display_name: 'Chief Complaint',
    action: 'retain',
    include: true,
    code: '10154-3',
    narrative: 'retain',
    versions: ['1.1', '3.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
];

const sectionsWithReconstruct: ConfiguredSection[] = [
  {
    display_name: 'Results section',
    action: 'refine',
    include: true,
    code: '30954-2',
    narrative: 'reconstruct',
    versions: ['1.1', '3.0', '3.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
  {
    display_name: 'Medications section',
    action: 'retain',
    include: true,
    code: '10160-0',
    narrative: 'retain',
    versions: ['3.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
];

const sectionsWithKeepOnMatch: ConfiguredSection[] = [
  {
    display_name: 'Results section',
    action: 'refine',
    include: true,
    code: '30954-2',
    narrative: 'keep_on_match',
    versions: ['1.1', '3.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
  {
    display_name: 'Immunizations section',
    action: 'retain',
    include: true,
    code: '11369-6',
    narrative: 'keep_on_match',
    versions: ['3.1', '3.1.1'],
    section_type: 'standard',
    uncoded: 'remove',
  },
];

function renderPage() {
  return render(
    <MemoryRouter
      initialEntries={[
        `/configurations/${MOCK_CONFIG_DRAFT_ID}/customize-sections`,
      ]}
    >
      <TestProviders>
        <Routes>
          <Route
            path="/configurations/:id/customize-sections"
            element={<CustomizeSections />}
          />
        </Routes>
      </TestProviders>
    </MemoryRouter>
  );
}

describe('Configuration sections', () => {
  it('should display sections based on stored section data', () => {
    renderPage();

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(5);

    const getRow = (index: number) => {
      const row = rows[index];
      return {
        includeSwitch: within(row).getByLabelText(
          /Include .* section rules in refined document/i
        ),

        nameCell: within(row).getAllByRole('cell')[1],
        codedDataSwitch: within(row).queryByRole('switch', {
          name: /Refine .* section|Keep original for .* section/i,
        }),

        narrativeSelect: within(row).queryByRole('combobox'),
      };
    };

    const history = getRow(1);
    const med = getRow(2);
    const imm = getRow(3);
    const custom = getRow(4);

    expect(history.includeSwitch).toBeChecked();

    expect(history.nameCell).toHaveTextContent('History section');
    expect(history.codedDataSwitch).toBeInTheDocument();
    expect(history.codedDataSwitch).toBeChecked();
    expect(history.narrativeSelect).toBeInTheDocument();
    expect(history.narrativeSelect).toHaveValue('remove');

    expect(med.includeSwitch).not.toBeChecked();

    expect(med.nameCell).toHaveTextContent('Med section');
    expect(med.codedDataSwitch).not.toBeInTheDocument();
    expect(med.narrativeSelect).not.toBeInTheDocument();

    expect(imm.includeSwitch).toBeChecked();

    expect(imm.nameCell).toHaveTextContent('Immunizations section');
    expect(imm.codedDataSwitch).toBeInTheDocument();
    expect(imm.codedDataSwitch).not.toBeChecked();
    expect(imm.narrativeSelect).toBeInTheDocument();
    expect(imm.narrativeSelect).toHaveValue('remove');

    expect(custom.includeSwitch).toBeChecked();

    expect(custom.nameCell).toHaveTextContent(
      'Mock custom sectionCustommock-custom-sectionEdit|Delete'
    );
    expect(custom.codedDataSwitch).toBeInTheDocument();
    expect(custom.codedDataSwitch).toBeChecked();
    expect(custom.narrativeSelect).toBeInTheDocument();
    expect(custom.narrativeSelect).toHaveValue('retain');
  });

  it('should render narrative dropdown with correct options', () => {
    renderPage();

    const selects = screen.getAllByRole('combobox');
    expect(selects.length).toBeGreaterThanOrEqual(1);

    const firstSelect = selects[0];
    const options = within(firstSelect).getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent('Keep original');
    expect(options[0]).toHaveValue('retain');
    expect(options[1]).toHaveTextContent('Keep on match');
    expect(options[1]).toHaveValue('keep_on_match');
    expect(options[2]).toHaveTextContent('Exclude');
    expect(options[2]).toHaveValue('remove');
  });

  it('should blank out narrative controls for excluded rows', () => {
    renderPage();

    const rows = screen.getAllByRole('row');
    const medRow = rows[2];

    expect(
      within(medRow).queryByRole('switch', {
        name: /Refine Med section section/i,
      })
    ).not.toBeInTheDocument();
    expect(within(medRow).queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('should disable narrative dropdown for disabled section LOINC codes', () => {
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithDisabled,
        },
      },
    });
    renderPage();

    const disabledSectionName = screen.getByText('Disabled section');
    const row = disabledSectionName.closest('tr');
    expect(row).not.toBeNull();
    const select = row && within(row).queryByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(select).toBeDisabled();
  });

  it('should lock the include toggle for trigger code sections', () => {
    renderPage();

    // Immunizations (11369-6) carries trigger code templates in the eICR IG
    const row = screen.getByText('Immunizations section').closest('tr');
    expect(row).not.toBeNull();

    const includeSwitch = within(row!).getByLabelText(
      /Include .* section rules in refined document/i
    );
    expect(includeSwitch).toBeDisabled();
    expect(includeSwitch).toBeChecked();
  });

  it('should keep coded data and narrative configurable for trigger code sections', () => {
    renderPage();

    const row = screen.getByText('Immunizations section').closest('tr');
    expect(row).not.toBeNull();

    // only removal is locked — the remaining controls stay under user control
    const codedDataSwitch = within(row!).getByRole('switch', {
      name: /Refine .* section|Keep original for .* section/i,
    });
    expect(codedDataSwitch).toBeEnabled();

    const narrativeSelect = within(row!).getByRole('combobox');
    expect(narrativeSelect).toBeEnabled();
  });

  it('should leave the include toggle enabled for non-trigger sections', () => {
    renderPage();

    const row = screen.getByText('History section').closest('tr');
    expect(row).not.toBeNull();

    expect(
      within(row!).getByLabelText(
        /Include .* section rules in refined document/i
      )
    ).toBeEnabled();
  });

  it('should allow custom section additions', async () => {
    const user = userEvent.setup();

    renderPage();

    expect(screen.getByText('Add custom section')).toBeInTheDocument();
    await user.click(screen.getByText('Add custom section'));

    expect(
      screen.getByText('Add a custom section', { selector: 'h2' })
    ).toBeInTheDocument();
    await user.type(
      screen.getByLabelText('Display name (for this section)', { exact: true }),
      'sample name'
    );
    await user.type(
      screen.getByLabelText('LOINC code', { exact: true }),
      'sample code'
    );
    expect(
      screen.getByRole('button', { name: 'Add section' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Close this window' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('should allow custom section edits', () => {
    renderPage();

    const cell = screen.getByText('Mock custom section');
    const row = cell.closest('tr');

    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Mock custom section"');
    }

    expect(
      within(row).getByRole('button', { name: /edit/i })
    ).toBeInTheDocument();
  });

  it('should allow custom section deletions', () => {
    renderPage();

    const cell = screen.getByText('Mock custom section');
    const row = cell.closest('tr');

    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Mock custom section"');
    }

    expect(
      within(row).getByRole('button', { name: /delete/i })
    ).toBeInTheDocument();
  });

  it('should not show Reconstruct option for narrative-only sections', () => {
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithNarrativeOnly,
        },
      },
    });

    renderPage();

    const chiefComplaintName = screen.getByText('Chief Complaint');
    const row = chiefComplaintName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Chief Complaint"');
    }

    const select = within(row).getByRole('combobox');
    const options = within(select).getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveValue('retain');
    expect(options[1]).toHaveValue('keep_on_match');
    expect(options[1]).toBeDisabled();
    expect(options[2]).toHaveValue('remove');
  });

  it('should disable Reconstruct option when coded data action is retain', () => {
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithReconstruct,
        },
      },
    });

    renderPage();

    const medicationsName = screen.getByText('Medications section');
    const row = medicationsName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Medications section"');
    }

    const select = within(row).getByRole('combobox');
    const options = within(select).getAllByRole('option');
    const reconstructOption = options.find(
      (opt) => opt.getAttribute('value') === 'reconstruct'
    );
    expect(reconstructOption).toBeDisabled();
  });

  it('should enable Reconstruct option when coded data action is reconstruct', () => {
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithReconstruct,
        },
      },
    });
    renderPage();

    const problemsName = screen.getByText('Results section');
    const row = problemsName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Results section"');
    }

    const select = within(row).getByRole('combobox');
    const options = within(select).getAllByRole('option');
    const reconstructOption = options.find(
      (opt) => opt.getAttribute('value') === 'reconstruct'
    );
    expect(reconstructOption).toBeDefined();
    expect(reconstructOption).not.toBeDisabled();
  });

  it('should show error when trying to switch coded data to retain while narrative is reconstruct', async () => {
    const user = userEvent.setup();
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithReconstruct,
        },
      },
    });
    renderPage();

    const problemsName = screen.getByText('Results section');
    const row = problemsName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Results section"');
    }

    const switchElement = within(row).getByRole('switch', {
      name: /Refine Results section section/i,
    });
    expect(switchElement).toBeChecked();

    await user.click(switchElement);

    const errorMessage = await within(row).findByRole('alert');
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent(
      /To reconstruct narrative, "Refine" must be selected/
    );
  });

  it('should enable Keep on match option when coded data action is refine', () => {
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithKeepOnMatch,
        },
      },
    });

    renderPage();

    const problemsName = screen.getByText('Results section');
    const row = problemsName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Results section"');
    }

    const select = within(row).getByRole('combobox');
    const options = within(select).getAllByRole('option');
    const keepOnMatchOption = options.find(
      (opt) => opt.getAttribute('value') === 'keep_on_match'
    );
    expect(keepOnMatchOption).toBeDefined();
    expect(keepOnMatchOption).not.toBeDisabled();
  });

  it('should disable Keep on match option when coded data action is retain', () => {
    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithKeepOnMatch,
        },
      },
    });
    renderPage();

    const immName = screen.getByText('Immunizations section');
    const row = immName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Immunizations section"');
    }

    const select = within(row).getByRole('combobox');
    const options = within(select).getAllByRole('option');
    const keepOnMatchOption = options.find(
      (opt) => opt.getAttribute('value') === 'keep_on_match'
    );
    expect(keepOnMatchOption).toBeDefined();
    expect(keepOnMatchOption).toBeDisabled();
  });

  it('should show error when trying to switch coded data to retain while narrative is keep_on_match', async () => {
    const user = userEvent.setup();

    (useGetConfiguration as unknown as Mock).mockReturnValue({
      data: {
        data: {
          ...baseMockConfig,
          section_processing: sectionsWithKeepOnMatch,
        },
      },
    });

    renderPage();

    const problemsName = screen.getByText('Results section');
    const row = problemsName.closest('tr');
    expect(row).not.toBeNull();

    if (!row) {
      throw new Error('Could not find table row for "Results section"');
    }

    const switchElement = within(row).getByRole('switch', {
      name: /Refine Results section section/i,
    });
    expect(switchElement).toBeChecked();

    await user.click(switchElement);

    const errorMessage = await within(row).findByRole('alert');
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent(
      /To keep narrative on match, "Refine" must be selected/
    );
  });

  it('should open info modal when clicking ? icon', async () => {
    const user = userEvent.setup();

    renderPage();

    const infoButtons = screen.getAllByText('More information');
    await user.click(infoButtons[1]);

    expect(screen.getByText('Narrative data')).toBeInTheDocument();
  });
});

describe('Uncoded data column', () => {
  const uncodedSections: ConfiguredSection[] = [
    {
      display_name: 'Medications section',
      action: 'refine',
      include: true,
      code: '10160-0',
      narrative: 'retain',
      versions: ['3.1.1'],
      section_type: 'standard',
      uncoded: 'keep',
    },
    {
      display_name: 'Immunizations section',
      action: 'retain',
      include: true,
      code: '11369-6',
      narrative: 'retain',
      versions: ['3.1.1'],
      section_type: 'standard',
      uncoded: 'keep',
    },
    {
      display_name: 'Chief Complaint',
      action: 'retain',
      include: true,
      code: '10154-3',
      narrative: 'retain',
      versions: ['3.1.1'],
      section_type: 'standard',
      uncoded: 'remove',
    },
    {
      display_name: 'Mock custom section',
      action: 'refine',
      include: true,
      code: 'mock-custom-section',
      narrative: 'retain',
      versions: [],
      section_type: 'custom',
      uncoded: 'remove',
    },
    {
      display_name: 'Excluded section',
      action: 'refine',
      include: false,
      code: '11450-4',
      narrative: 'retain',
      versions: ['3.1.1'],
      section_type: 'standard',
      uncoded: 'remove',
    },
  ];

  const renderWith = (section_processing: ConfiguredSection[]) => {
    (useGetConfiguration as Mock).mockReturnValue({
      data: { data: { ...baseMockConfig, section_processing } },
    });
    renderPage();
  };

  afterEach(() => {
    (useUpdateSection as Mock).mockRestore();
  });

  const rowFor = (name: string) =>
    screen.getByText(name).closest('tr') as HTMLElement;

  it('should explain the column in a tooltip', async () => {
    const user = userEvent.setup();
    renderWith(uncodedSections);

    const header = screen.getByRole('columnheader', { name: /Uncoded data/i });
    await user.hover(
      within(header).getByRole('button', { name: /More information/i })
    );

    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Choose whether to keep or remove uncoded data as part of refinement.'
    );
  });

  it('should show Keep or Remove beside a switch on a refined standard section', () => {
    renderWith([
      uncodedSections[0],
      {
        ...uncodedSections[0],
        display_name: 'Problems',
        code: '11450-4',
        uncoded: 'remove',
      },
    ]);

    // named for its current state, like the coded data switch beside it
    expect(
      screen.getByRole('switch', {
        name: 'Keep uncoded data for Medications section section',
      })
    ).toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Remove uncoded data for Problems section',
      })
    ).not.toBeChecked();
    expect(within(rowFor('Problems')).getByText('Remove')).toHaveClass(
      'italic'
    );
  });

  // the uncoded cell, after include, name and coded data
  const uncodedCell = (name: string) =>
    within(rowFor(name)).getAllByRole('cell')[3];

  it.each([
    ['a narrative-only section', 'Chief Complaint'],
    ['a custom section', 'Mock custom section'],
  ])('should say not applicable on %s', (_, name) => {
    renderWith(uncodedSections);

    expect(uncodedCell(name)).toHaveTextContent(
      /^Not applicable for this section$/
    );
  });

  it.each([
    ['a retained section', 'Immunizations section'],
    ['an excluded section', 'Excluded section'],
  ])('should leave the cell empty on %s', (_, name) => {
    renderWith(uncodedSections);

    expect(uncodedCell(name)).toBeEmptyDOMElement();
  });

  it('should send the chosen value with the section update', async () => {
    const user = userEvent.setup();
    const mutate = vi.fn();
    (useUpdateSection as Mock).mockReturnValue({ mutate });
    renderWith(uncodedSections);

    // the state text is the switch's label, so clicking it toggles too
    await user.click(within(rowFor('Medications section')).getByText('Keep'));

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          current_code: '10160-0',
          uncoded: 'remove',
        }),
      }),
      expect.anything()
    );
  });
});
