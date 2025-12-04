import { AssemblyComponentUpdate, AssemblyHeaderUpdate, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyChangeTracking } from '@hcworkspace/hcui/takeoff/assemblies/model';

export function trackComponentAdded(changes: AssemblyChangeTracking, newComponent: AssemblyItem): AssemblyChangeTracking {
  if(!changes) return;

  return {
    ...changes,
    newAssemblyComponents: {
      ...changes?.newAssemblyComponents,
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
  if (updatedChanges.newAssemblyComponents?.[componentUpdate.id]) {
    updatedChanges.newAssemblyComponents = {
      ...updatedChanges.newAssemblyComponents,
      [componentUpdate.id]: {
        ...updatedChanges.newAssemblyComponents[componentUpdate.id],
        ...componentUpdate,
      },
    };
    return updatedChanges;
  }
  updatedChanges.updatedAssemblyComponents = {
    ...updatedChanges.updatedAssemblyComponents,
    [componentUpdate.id]: {
      ...updatedChanges.updatedAssemblyComponents?.[componentUpdate.id],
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
  if (updatedChanges.newAssemblyComponents?.[deletedAsemblyItemId]) {
    const { [deletedAsemblyItemId]: _, ...newAssemblyComponents } = updatedChanges.newAssemblyComponents;
    updatedChanges.newAssemblyComponents = newAssemblyComponents;
    return updatedChanges;
  }
  if (updatedChanges.updatedAssemblyComponents?.[deletedAsemblyItemId]) {
    const { [deletedAsemblyItemId]: _, ...updatedAssemblyComponents } = updatedChanges.updatedAssemblyComponents;
    updatedChanges.updatedAssemblyComponents = updatedAssemblyComponents;
  }
  updatedChanges.deletedAssemblyComponentIds = [
    ...(updatedChanges.deletedAssemblyComponentIds ?? []),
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
    headerChanges: {
      ...changes.headerChanges || {},
      ...headerUpdate,
    },
  };
  return updatedChanges;
}
