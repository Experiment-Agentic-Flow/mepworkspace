import { IFabItem, findRuntimeModelKeyForWorkPackageId, findSeedForWorkPackageId } from '@hcworkspace/fabui-design/shared/data-access';
import {
  WorkPackage,
  isWorkPackagePendingModelDefinition,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackageFormData } from './components/work-package-form/work-package-form.models';

/** Map a Corsa list-page work package into a viewer fabrication IFabItem for NgRx import. */
export function mapWorkPackageToFabItem(wp: WorkPackage, workPackageColor?: string): IFabItem {
  return {
    fabItemType: 'wp',
    id: wp.id,
    name: wp.name,
    description: wp.description,
    workPackageColor: workPackageColor ?? '#6a6e79',
    startDate: wp.fabricationStartDate ?? wp.createdAt,
    deliveryDate: wp.dueDate ?? wp.needByDate,
    vdcDueDate: wp.vdcDueDate,
    fabricationStartDate: wp.fabricationStartDate,
    fabDataWorkPackage: { status: wp.status },
    tags: wp.tags ?? [],
    workshopSlug: wp.workshopAssignments?.[0]?.workshopSlug,
    children: [],
    createdDate: wp.createdAt,
  };
}

/** Count unique fabrication element ids from assembly + loose selections. */
export function countFabricationScopeElements(
  assemblyIds: string[],
  looseElementIds: string[],
  allAssemblies: IFabItem[]
): number {
  const ids = new Set<string>();
  for (const assemblyId of assemblyIds) {
    const assembly = allAssemblies.find((item) => item.id === assemblyId);
    assembly?.itemIds?.forEach((id) => ids.add(id));
  }
  looseElementIds.forEach((id) => ids.add(id));
  return ids.size;
}

function collectLooseElementIdsFromContainer(looseContainer: IFabItem | undefined): string[] {
  const ids: string[] = [];
  if (!looseContainer?.children) return ids;
  for (const lc of looseContainer.children) {
    if (lc.fabItemType === 'lc' && lc.itemIds) {
      ids.push(...lc.itemIds);
    }
  }
  return ids;
}

/** Collect all element IDs belonging to a work package (assembly parts + loose elements, including inside groups). */
export function collectWorkPackageElementIds(wp: IFabItem, allAssemblies: IFabItem[]): string[] {
  const ids: string[] = [];

  const wpAssemblies = allAssemblies.filter((a) => a.workPackageId === wp.id);
  for (const assembly of wpAssemblies) {
    if (assembly.itemIds) {
      ids.push(...assembly.itemIds);
    }
  }

  if (wp.children) {
    ids.push(...collectLooseElementIdsFromContainer(wp.children.find((c) => c.fabItemType === 'loose')));
    for (const child of wp.children) {
      if (child.fabItemType === 'group') {
        ids.push(
          ...collectLooseElementIdsFromContainer(child.children?.find((c) => c.fabItemType === 'loose'))
        );
      }
    }
  }

  return ids;
}

/**
 * Collect all viewer element IDs referenced by form data
 * (assembly itemIds + loose element IDs) for transparency hiding.
 */
export function collectFormElementIds(formData: WorkPackageFormData, allAssemblies: IFabItem[]): string[] {
  const ids: string[] = [];

  for (const assemblyId of formData.assemblyIds) {
    const assembly = allAssemblies.find((a) => a.id === assemblyId);
    if (assembly?.itemIds) {
      ids.push(...assembly.itemIds);
    }
  }

  ids.push(...formData.looseElementIds);
  return ids;
}

/** List-page placeholder WPs that can be assigned to the active model in the viewer. */
export function filterUnassignedWorkPackages(
  allWorkPackages: WorkPackage[],
  corsaProjectId: string | undefined,
  modelScopedIds: Set<string>
): WorkPackage[] {
  if (!corsaProjectId) return [];

  return allWorkPackages.filter((wp) => {
    if (wp.projectId !== corsaProjectId) return false;
    if (!isWorkPackagePendingModelDefinition(wp)) return false;
    if (findSeedForWorkPackageId(wp.id) != null) return false;
    if (findRuntimeModelKeyForWorkPackageId(wp.id)) return false;
    if (modelScopedIds.has(wp.id)) return false;
    return true;
  });
}
