import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

export interface StageHeader {
  headerKey: string;
  assemblyHeaderId: string;
  description: string;
  count: number;
  length: number;
  numberOfRuns: number;
  lengthMultiplier?: number;
  lengthAddition?: number;
  category: AssemblyCategory;
  assemblyType: AssemblyType;
  totalPrice: number;
  totalLabor: number;
  isEditing: boolean;
  metadata: Metadata;
}

export interface Metadata {
  createdDate: Date;
}
