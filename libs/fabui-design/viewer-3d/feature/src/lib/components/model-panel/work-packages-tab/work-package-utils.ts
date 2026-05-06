import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackageFormData } from './components/work-package-form/work-package-form.models';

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
