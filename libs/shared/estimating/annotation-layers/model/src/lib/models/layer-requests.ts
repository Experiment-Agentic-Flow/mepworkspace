export interface CreateLayerRequest {
  name: string;
  estimateId: string;
  styleId?: string;
}

export interface PatchLayerRequest {
  name?: string;
  styleId?: string | null;
}
