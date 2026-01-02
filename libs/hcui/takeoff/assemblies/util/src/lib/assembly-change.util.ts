import { AssemblyComponentUpdate, AssemblyHeaderUpdate, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyChangeTracking } from '@hcworkspace/hcui/takeoff/assemblies/model';

export function trackComponentAdded(changes: AssemblyChangeTracking, newComponent: AssemblyItem): AssemblyChangeTracking {
  if(!changes) return;

  return {
    ...changes,
    newComponents: {
      ...changes?.newComponents,
      [newComponent.assemblyItemId]: newComponent,
    },
  };
}

export function trackComponentUpdated(
  changes: AssemblyChangeTracking,
  componentUpdate: AssemblyComponentUpdate,
): AssemblyChangeTracking {
  if(!changes) return;

  const updatedChanges = { ...changes };
  if (updatedChanges.newComponents?.[componentUpdate.lineItemId]) {
    updatedChanges.newComponents = {
      ...updatedChanges.newComponents,
      [componentUpdate.lineItemId]: {
        ...updatedChanges.newComponents[componentUpdate.lineItemId],
        ...componentUpdate,
      },
    };
    return updatedChanges;
  }
  updatedChanges.componentUpdates = {
    ...updatedChanges.componentUpdates,
    [componentUpdate.lineItemId]: {
      ...updatedChanges.componentUpdates?.[componentUpdate.lineItemId],
      ...componentUpdate,
    },
  };
  return updatedChanges;
}

export function trackComponentRemoved(
  changes: AssemblyChangeTracking,
  deletedAsemblyItemId: string
): AssemblyChangeTracking {
  if(!changes) return;
  
  const updatedChanges = { ...changes };
  if (updatedChanges.newComponents?.[deletedAsemblyItemId]) {
    const { [deletedAsemblyItemId]: _, ...newAssemblyComponents } = updatedChanges.newComponents;
    updatedChanges.newComponents = newAssemblyComponents;
    return updatedChanges;
  }
  if (updatedChanges.componentUpdates?.[deletedAsemblyItemId]) {
    const { [deletedAsemblyItemId]: _, ...componentUpdates } = updatedChanges.componentUpdates;
    updatedChanges.componentUpdates = componentUpdates;
  }
  updatedChanges.deletedComponentIds = [
    ...(updatedChanges.deletedComponentIds ?? []),
    deletedAsemblyItemId,
  ];
  return updatedChanges;
}

export function trackHeaderUpdated(
  changes: AssemblyChangeTracking,
  headerUpdate: Partial<AssemblyHeaderUpdate>
): AssemblyChangeTracking {
  if(!changes) return;

  const updatedChanges: AssemblyChangeTracking = {
    ...changes,
    headerUpdates: {
      ...changes.headerUpdates || {},
      ...headerUpdate,
    },
  };
  return updatedChanges;
}
