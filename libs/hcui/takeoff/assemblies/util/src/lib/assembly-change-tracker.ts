import {
  AssemblyComponentUpdate,
  AssemblyHeaderUpdate,
  AssemblyItem,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyChangeTracking } from '@hcworkspace/hcui/takeoff/assemblies/model';

/**
 * Tracks a newly added component in the assembly changeset.
 *
 * @param currentChanges - Current change tracking state
 * @param newComponent - Component being added
 * @returns Updated change tracking state with the new component added
 */
export function trackComponentAdded(
  currentChanges: AssemblyChangeTracking,
  newComponent: AssemblyItem
): AssemblyChangeTracking {
  if (!currentChanges) return;

  return {
    ...currentChanges,
    newComponents: {
      ...currentChanges?.newComponents,
      [newComponent.assemblyItemId]: newComponent,
    },
  };
}

/**
 * Tracks updates to an existing or newly added component.
 * If the component was newly added, merges the update into newComponents.
 * Otherwise, records the update in componentUpdates.
 *
 * @param currentChanges - Current change tracking state
 * @param componentUpdate - Partial update to apply
 * @returns Updated change tracking state
 */
export function trackComponentUpdated(
  currentChanges: AssemblyChangeTracking,
  componentUpdate: AssemblyComponentUpdate
): AssemblyChangeTracking {
  if (!currentChanges) return;

  const updatedChanges = { ...currentChanges };
  var newlyAddedComponent = updatedChanges.newComponents?.[componentUpdate.lineItemId];

  // If the component was newly added, merge updates into newComponents
  if (newlyAddedComponent) {
    updatedChanges.newComponents = {
      ...updatedChanges.newComponents,
      [componentUpdate.lineItemId]: {
        ...newlyAddedComponent,
        // conditional spreading to only map update fields that are defined
        ...(componentUpdate.itemQuantity !== undefined && { quantity: componentUpdate.itemQuantity }),
        ...(componentUpdate.itemFrequency !== undefined && { frequency: componentUpdate.itemFrequency }),
        ...(componentUpdate.calculationBaseType !== undefined && {
          calculationBase: componentUpdate.calculationBaseType,
        }),
      },
    };
    return updatedChanges;
  }

  // Otherwise, merge updates into componentUpdates
  updatedChanges.componentUpdates = {
    ...updatedChanges.componentUpdates,
    [componentUpdate.lineItemId]: {
      ...updatedChanges.componentUpdates?.[componentUpdate.lineItemId],
      ...componentUpdate,
    },
  };
  return updatedChanges;
}

/**
 * Tracks removal of a component.
 * If the component was newly added, removes it from newComponents.
 * Otherwise, adds its ID to deletedComponentIds.
 *
 * @param changes - Current change tracking state
 * @param deletedAssemblyItemId - ID of component being removed
 * @returns Updated change tracking state
 */
export function trackComponentRemoved(
  currentChanges: AssemblyChangeTracking,
  deletedAsemblyItemId: string
): AssemblyChangeTracking {
  if (!currentChanges) return;

  const updatedChanges = { ...currentChanges };
  // Check if the component to be deleted was a newly added component and just remove from newComponents
  if (updatedChanges.newComponents?.[deletedAsemblyItemId]) {
    const { [deletedAsemblyItemId]: _, ...newAssemblyComponents } = updatedChanges.newComponents;
    updatedChanges.newComponents = newAssemblyComponents;
    return updatedChanges;
  }
  // Otherwise, remove any pending updates for the component and add to deletedComponentIds
  if (updatedChanges.componentUpdates?.[deletedAsemblyItemId]) {
    const { [deletedAsemblyItemId]: _, ...componentUpdates } = updatedChanges.componentUpdates;
    updatedChanges.componentUpdates = componentUpdates;
  }
  updatedChanges.deletedComponentIds = [...(updatedChanges.deletedComponentIds ?? []), deletedAsemblyItemId];

  return updatedChanges;
}

/**
 * Tracks updates to assembly header properties (description, count, length).
 *
 * @param currentChanges - Current change tracking state
 * @param headerUpdate - Partial header updates to merge
 * @returns Updated change tracking state
 */
export function trackHeaderUpdated(
  currentChanges: AssemblyChangeTracking,
  headerUpdate: Partial<AssemblyHeaderUpdate>
): AssemblyChangeTracking {
  if (!currentChanges) return;

  const updatedChanges: AssemblyChangeTracking = {
    ...currentChanges,
    headerUpdates: {
      ...(currentChanges.headerUpdates || {}),
      ...headerUpdate,
    },
  };
  return updatedChanges;
}
