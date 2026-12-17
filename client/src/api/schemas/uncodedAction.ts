
export type UncodedAction = typeof UncodedAction[keyof typeof UncodedAction];


export const UncodedAction = {
  keep: 'keep',
  remove: 'remove',
} as const;
