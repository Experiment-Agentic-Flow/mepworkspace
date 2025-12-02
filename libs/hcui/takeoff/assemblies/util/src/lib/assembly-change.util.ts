import { AssemblyHeaderUpdate, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyChangeTracking } from '@hcworkspace/hcui/takeoff/assemblies/model';

export function trackComponentAdded(
  changes: AssemblyChangeTracking,
  component: AssemblyItem
): AssemblyChangeTracking {
  return {
    ...changes,
    newAssemblyComponents: {
      ...changes?.newAssemblyComponents,
      [component.assemblyItemId]: component,
    },
  };
}

export function trackComponentUpdated(
  changes: AssemblyChangeTracking,
  assemblyItemId: string,
  newChange: Partial<AssemblyItem>
): AssemblyChangeTracking {
  const updatedChanges = { ...changes };
  if (updatedChanges.newAssemblyComponents?.[assemblyItemId]) {
    updatedChanges.newAssemblyComponents = {
      ...updatedChanges.newAssemblyComponents,
      [assemblyItemId]: {
        ...updatedChanges.newAssemblyComponents[assemblyItemId],
        ...newChange,
      },
    };
    return updatedChanges;
  }
  updatedChanges.updatedAssemblyComponents = {
    ...updatedChanges.updatedAssemblyComponents,
    [assemblyItemId]: {
      ...updatedChanges.updatedAssemblyComponents?.[assemblyItemId],
      ...newChange,
    },
  };
  return updatedChanges;
}

export function trackComponentRemoved(
  changes: AssemblyChangeTracking,
  deletedAsemblyItemId: string
): AssemblyChangeTracking {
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
  headerChange: Partial<AssemblyHeaderUpdate>
): AssemblyChangeTracking {
  const updatedChanges: AssemblyChangeTracking = { ...changes, headerChanges: { ...headerChange } };
  return updatedChanges;
}
