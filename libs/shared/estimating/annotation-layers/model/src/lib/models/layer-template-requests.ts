export interface CreateLayerTemplateRequest {
  name: string;
  description: string;
  industries: string[];
  layers: {
    name: string;
    styleId?: string | null;
  }[];
}

export interface PatchLayerTemplateRequest {
  name?: string;
  description?: string;
  industries?: string[];
  layers?: {
    id?: string;
    name: string;
    styleId?: string | null;
    deleted?: boolean;
  }[];
}
