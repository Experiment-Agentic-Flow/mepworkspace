import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackageStatus } from '@hcworkspace/fabui-design/work-packages/data-access';

export interface EditableWorkPackage extends IFabItem {
  status?: WorkPackageStatus;
  vdcDueDate?: Date | string | null;
  fabricationStartDate?: Date | string | null;
  tags?: string[];
  workshopSlug?: string;
}

/** Emitted on create — contains all data. */
export interface WorkPackageFormData {
  name: string;
  status: WorkPackageStatus;
  endDate?: string;
  vdcDueDate: string;
  fabricationStartDate: string;
  color: string;
  description: string;
  tags: string[];
  workshopSlug?: string;
  assemblyIds: string[];
  looseElementIds: string[];
}

/** Emitted when saving a single section in edit mode. */
export interface WorkPackageDetailsData {
  name: string;
  status: WorkPackageStatus;
  endDate: string;
  vdcDueDate: string;
  fabricationStartDate: string;
  color: string;
  description: string;
  tags: string[];
  workshopSlug?: string;
}

export interface WorkPackageAssemblyData {
  assemblyIds: string[];
}

export interface WorkPackageLooseData {
  looseElementIds: string[];
}
