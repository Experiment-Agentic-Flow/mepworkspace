import type { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { mapFabItemToCorsaWorkPackage } from '@hcworkspace/fabui-design/shared/data-access';
import type { WorkPackage } from '../models/work-package.model';

export function mapFabItemToWorkPackage(
  wp: IFabItem,
  corsaProjectId: string,
  assemblies: IFabItem[] = []
): WorkPackage {
  return mapFabItemToCorsaWorkPackage(wp, corsaProjectId, assemblies) as WorkPackage;
}
