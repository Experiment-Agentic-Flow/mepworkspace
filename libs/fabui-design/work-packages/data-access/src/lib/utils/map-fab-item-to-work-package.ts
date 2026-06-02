import type { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { mapFabItemToCorsaWorkPackage } from '@hcworkspace/fabui-design/shared/data-access';
import type { WorkPackage } from '../models/work-package.model';

export function mapFabItemToWorkPackage(wp: IFabItem, corsaProjectId: string): WorkPackage {
  return mapFabItemToCorsaWorkPackage(wp, corsaProjectId) as WorkPackage;
}
