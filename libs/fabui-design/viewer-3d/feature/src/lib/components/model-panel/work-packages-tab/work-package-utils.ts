import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackageFormData } from './components/work-package-form/work-package-form.models';

/** Collect all element IDs belonging to a work package (assembly parts + loose elements). */
export function collectWorkPackageElementIds(wp: IFabItem, allAssemblies: IFabItem[]): string[] {
  const ids: string[] = [];

  const wpAssemblies = allAssemblies.filter((a) => a.workPackageId === wp.id);
  for (const assembly of wpAssemblies) {
    if (assembly.itemIds) {
      ids.push(...assembly.itemIds);
    }
  }

  if (wp.children) {
    const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
    if (looseContainer?.children) {
      for (const lc of looseContainer.children) {
        if (lc.itemIds) {
          ids.push(...lc.itemIds);
        }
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
