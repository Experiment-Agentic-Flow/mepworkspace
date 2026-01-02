import { AssemblyItem } from './assembly-item.model';
import { AssemblyComponentUpdate, AssemblyHeaderUpdate } from './update-assembly-line-item.model';

export interface AssemblyChangeTracking {
  headerUpdates: { description?: string; count?: number; length?: number };
  newComponents: Record<string, AssemblyItem>;
  componentUpdates: Record<string, AssemblyComponentUpdate>;
  deletedComponentIds: string[];
}