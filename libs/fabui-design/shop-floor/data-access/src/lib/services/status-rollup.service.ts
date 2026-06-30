import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import {
  DEFAULT_DEPARTMENT_STATUS,
  DepartmentStatus,
  ShopStructureService,
  WorkPackage,
  WorkPackageDepartmentStatus,
  WorkPackageStatus,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Department } from '../models/checkpoint.model';
import { CheckpointService } from './checkpoint.service';
import { WorkPackagesService } from '@hcworkspace/fabui-design/work-packages/data-access';

const DEPARTMENT_KEYS: Record<Department, keyof WorkPackageDepartmentStatus> = {
  Fabrication: 'fabrication',
  Shipping: 'shipping',
  Field: 'field',
};

export type WorkPackageShopStatus = 'queued' | 'in-progress' | 'on-hold';

@Injectable({ providedIn: 'root' })
export class StatusRollupService {
  private readonly checkpointService = inject(CheckpointService);
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly shopStructure = inject(ShopStructureService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly allAssemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] });

  computeDepartmentStatus(workPackageId: string): WorkPackageDepartmentStatus {
    const assemblies = this.allAssemblies().filter((assembly) => assembly.workPackageId === workPackageId);
    if (assemblies.length === 0) {
      return { ...DEFAULT_DEPARTMENT_STATUS };
    }

    const departments: Department[] = ['Fabrication', 'Shipping', 'Field'];
    const result = { ...DEFAULT_DEPARTMENT_STATUS };

    for (const department of departments) {
      const departmentCheckpoints = this.checkpointService
        .checkpoints()
        .filter((cp) => cp.department === department);
      if (departmentCheckpoints.length === 0) continue;

      let anyInProgress = false;
      let allComplete = true;
      let anyStarted = false;

      for (const assembly of assemblies) {
        for (const checkpoint of departmentCheckpoints) {
          const status = this.checkpointService.getAssemblyStatus(assembly.id, checkpoint.id).status;
          if (status === 'InProgress' || status === 'Hold') {
            anyInProgress = true;
            anyStarted = true;
            allComplete = false;
          } else if (status === 'Complete') {
            anyStarted = true;
          } else if (status === 'Queued') {
            allComplete = false;
          }
        }
      }

      const key = DEPARTMENT_KEYS[department];
      if (anyInProgress) {
        result[key] = 'In Progress';
      } else if (allComplete && anyStarted) {
        result[key] = 'Complete';
      } else if (anyStarted) {
        result[key] = 'In Progress';
      } else {
        result[key] = 'Not Started';
      }
    }

    return result;
  }

  refreshWorkPackageStatus(workPackageId: string): void {
    const departmentStatus = this.computeDepartmentStatus(workPackageId);
    this.workPackagesService.updateDepartmentStatus(workPackageId, departmentStatus);
  }

  refreshAllReleasedWorkPackages(): void {
    for (const wp of this.workPackagesService.workPackages()) {
      if (wp.isReleasedToShop) {
        this.refreshWorkPackageStatus(wp.id);
      }
    }
  }

  isBottleneck(workPackage: WorkPackage): boolean {
    const status = workPackage.departmentStatus ?? DEFAULT_DEPARTMENT_STATUS;
    return (
      status.fabrication === 'Complete' &&
      (status.shipping === 'Not Started' || status.field === 'Not Started')
    );
  }

  /** Shop-floor queue status for overview filtering (matches shop kanban semantics). */
  getWorkPackageShopStatus(workPackage: WorkPackage): WorkPackageShopStatus {
    if (workPackage.status === 'Hold') {
      return 'on-hold';
    }

    const assemblies = this.allAssemblies().filter((assembly) => assembly.workPackageId === workPackage.id);
    if (assemblies.length === 0) {
      return this.mapWorkPackageStatusToShopStatus(workPackage.status);
    }

    const workAreaSlug = workPackage.workAreaSlugs?.[0];
    const workArea = workAreaSlug ? this.shopStructure.getWorkAreaBySlug(workAreaSlug) : undefined;
    if (!workArea) {
      return this.mapWorkPackageStatusToShopStatus(workPackage.status);
    }

    let hasHold = false;
    let hasInProgress = false;
    let hasQueued = false;

    for (const assembly of assemblies) {
      const checkpointId = this.checkpointService.getCurrentCheckpointForAssembly(assembly.id, workArea.id);
      if (!checkpointId) {
        hasQueued = true;
        continue;
      }
      const status = this.checkpointService.getAssemblyStatus(assembly.id, checkpointId).status;
      if (status === 'Hold') {
        hasHold = true;
      } else if (status === 'InProgress') {
        hasInProgress = true;
      } else if (status === 'Queued') {
        hasQueued = true;
      }
    }

    if (hasHold) return 'on-hold';
    if (hasInProgress) return 'in-progress';
    if (hasQueued) return 'queued';

    return 'in-progress';
  }

  private mapWorkPackageStatusToShopStatus(status: WorkPackageStatus): WorkPackageShopStatus {
    if (status === 'Hold') return 'on-hold';
    if (status === 'In Progress' || status === 'At Risk' || status === 'Complete') return 'in-progress';
    return 'queued';
  }

  getDepartmentStatusLabel(status: DepartmentStatus): string {
    return status;
  }
}
