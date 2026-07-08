export interface Layer {
  id: string;
  name: string;
  estimateId: string;
  styleId?: string;
}

export const DEFAULT_LAYER_ID = 'default';
export const DEFAULT_LAYER_NAME = 'Default';
