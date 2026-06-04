/** Union type — modal can be in exactly one of these states, or closed (null). */
export type CarModalMode = 'create' | 'edit' | 'view' | 'delete';

export type CarModalState = CarModalMode | null;
