/**
 * Assembly NgRx Actions
 *
 * Actions for assembly creation, modification, and management.
 * Following Mike's pattern for action organization.
 */

import { createAction, props } from '@ngrx/store';
import {
  DomainType,
  IFabItem,
  AssemblyCreateRequest,
  AssemblyCreateResult,
  AssemblyPreview,
  AssemblyStatusType,
  AssemblySuggestion,
  AssemblyUpdateRequest,
  WorkPackageCreateRequest,
  WorkPackageUpdateRequest,
  WorkPackageGroupUpdateRequest,
} from '../../models/assembly.model';

// ============================================
// ASSEMBLY DATA LOADING
// ============================================

export const loadAssemblyData = createAction('[Assembly] Load Assembly Data', props<{ modelId: string }>());

export const loadAssemblyDataSuccess = createAction(
  '[Assembly] Load Assembly Data Success',
  props<{ modelId: string; items: IFabItem[] }>()
);

export const loadAssemblyDataFailure = createAction(
  '[Assembly] Load Assembly Data Failure',
  props<{ error: string }>()
);

export const loadWorkPackageData = createAction('[Assembly] Load Work Package Data', props<{ modelId: string }>());

export const loadWorkPackageDataSuccess = createAction(
  '[Assembly] Load Work Package Data Success',
  props<{ modelId: string; items: IFabItem[] }>()
);

export const loadWorkPackageDataFailure = createAction(
  '[Assembly] Load Work Package Data Failure',
  props<{ error: string }>()
);

/**
 * Idempotently merge hardcoded/seed fabrication rows for a loaded TC model file.
 * Skips ids already present so viewer/API data wins.
 */
export const mergeRegistryFabricationSeed = createAction(
  '[Assembly] Merge Registry Fabrication Seed',
  props<{ panelModelId: string; workPackages: IFabItem[]; assemblies: IFabItem[] }>()
);

export const clearModelData = createAction('[Assembly] Clear Model Data');

export const unloadModelData = createAction('[Assembly] Unload Model Data', props<{ modelId: string }>());

// ============================================
// ASSEMBLY SELECTION
// ============================================

export const setSelectedElements = createAction('[Assembly] Set Selected Elements', props<{ elementIds: string[] }>());

export const addToSelection = createAction('[Assembly] Add To Selection', props<{ elementIds: string[] }>());

export const removeFromSelection = createAction('[Assembly] Remove From Selection', props<{ elementIds: string[] }>());

export const clearSelectedElements = createAction('[Assembly] Clear Selected Elements');

export const setActiveAssembly = createAction('[Assembly] Set Active Assembly', props<{ assemblyId: string | null }>());

// ============================================
// ASSEMBLY PREVIEW
// ============================================

export const generateAssemblyPreview = createAction(
  '[Assembly] Generate Assembly Preview',
  props<{ elementIds: string[]; modelId: string; domain: DomainType }>()
);

export const generateAssemblyPreviewSuccess = createAction(
  '[Assembly] Generate Assembly Preview Success',
  props<{ preview: AssemblyPreview }>()
);

export const generateAssemblyPreviewFailure = createAction(
  '[Assembly] Generate Assembly Preview Failure',
  props<{ error: string }>()
);

export const clearAssemblyPreview = createAction('[Assembly] Clear Assembly Preview');

// ============================================
// ASSEMBLY CREATION
// ============================================

export const createAssembly = createAction('[Assembly] Create Assembly', props<{ request: AssemblyCreateRequest }>());

export const createAssemblySuccess = createAction(
  '[Assembly] Create Assembly Success',
  props<{ result: AssemblyCreateResult }>()
);

export const createAssemblyFailure = createAction('[Assembly] Create Assembly Failure', props<{ error: string }>());

// ============================================
// ASSEMBLY MODIFICATION
// ============================================

export const updateAssembly = createAction('[Assembly] Update Assembly', props<{ request: AssemblyUpdateRequest }>());

export const updateAssemblySuccess = createAction(
  '[Assembly] Update Assembly Success',
  props<{ assembly: IFabItem; previousId?: string }>()
);

export const updateAssemblyFailure = createAction('[Assembly] Update Assembly Failure', props<{ error: string }>());

export const updateAssemblyStatus = createAction(
  '[Assembly] Update Assembly Status',
  props<{ assemblyId: string; status: AssemblyStatusType }>()
);

export const updateAssemblyStatusSuccess = createAction(
  '[Assembly] Update Assembly Status Success',
  props<{ assemblyId: string; status: AssemblyStatusType }>()
);

export const updateAssemblyStatusFailure = createAction(
  '[Assembly] Update Assembly Status Failure',
  props<{ error: string }>()
);

// ============================================
// ASSEMBLY DELETION
// ============================================

export const deleteAssembly = createAction('[Assembly] Delete Assembly', props<{ assemblyId: string }>());

export const deleteAssemblySuccess = createAction(
  '[Assembly] Delete Assembly Success',
  props<{ assemblyId: string }>()
);

export const deleteAssemblyFailure = createAction('[Assembly] Delete Assembly Failure', props<{ error: string }>());

// ============================================
// ASSEMBLY SUGGESTIONS (AUTO-DETECTION)
// ============================================

export const getSuggestedAssemblies = createAction(
  '[Assembly] Get Suggested Assemblies',
  props<{ modelId: string; domain: DomainType }>()
);

export const getSuggestedAssembliesSuccess = createAction(
  '[Assembly] Get Suggested Assemblies Success',
  props<{ suggestions: AssemblySuggestion[] }>()
);

export const getSuggestedAssembliesFailure = createAction(
  '[Assembly] Get Suggested Assemblies Failure',
  props<{ error: string }>()
);

export const clearSuggestedAssemblies = createAction('[Assembly] Clear Suggested Assemblies');

// ============================================
// ELEMENT ID MIGRATION (viewer identity, §8.3)
// ============================================

/**
 * Re-key element ids across every record that holds them (assembly/work-package
 * itemIds, selected elements). Used by the federated viewer integration to
 * lazily migrate legacy numeric composite ids (`<fileId>.trb-<entityId>`) to
 * canonical GUID composites as the viewer reports {entityId, guid} pairs.
 */
export const remapElementIds = createAction(
  '[Assembly] Remap Element Ids',
  props<{ aliases: { from: string; to: string }[] }>()
);

// ============================================
// ASSEMBLY VISUALIZATION
// ============================================

export const highlightAssembly = createAction(
  '[Assembly] Highlight Assembly',
  props<{ assemblyId: string; color?: string }>()
);

export const clearHighlight = createAction('[Assembly] Clear Highlight');

export const isolateAssembly = createAction('[Assembly] Isolate Assembly', props<{ assemblyId: string }>());

export const showAllAssemblies = createAction('[Assembly] Show All Assemblies');

// ============================================
// ASSEMBLY VIEW MODE
// ============================================

export type AssemblyViewMode = 'tree' | 'workPackage' | 'status';

export const setAssemblyViewMode = createAction(
  '[Assembly] Set Assembly View Mode',
  props<{ mode: AssemblyViewMode }>()
);

// ============================================
// ASSEMBLY PANEL
// ============================================

export type AssemblyPanelType = 'none' | 'create' | 'edit' | 'details' | 'list';

export const setAssemblyPanelType = createAction(
  '[Assembly] Set Assembly Panel Type',
  props<{ panelType: AssemblyPanelType }>()
);

// ============================================
// ASSEMBLY NAMING
// ============================================

export const setAssemblyName = createAction('[Assembly] Set Assembly Name', props<{ name: string }>());

export const generateAssemblyName = createAction(
  '[Assembly] Generate Assembly Name',
  props<{ modelId: string; domain: DomainType; path: string[] }>()
);

export const generateAssemblyNameSuccess = createAction(
  '[Assembly] Generate Assembly Name Success',
  props<{ name: string }>()
);

// ============================================
// WORK PACKAGE ASSOCIATION
// ============================================

export const assignAssemblyToWorkPackage = createAction(
  '[Assembly] Assign Assembly To Work Package',
  props<{ assemblyId: string; workPackageId: string }>()
);

export const assignAssemblyToWorkPackageSuccess = createAction(
  '[Assembly] Assign Assembly To Work Package Success',
  props<{ assemblyId: string; workPackageId: string }>()
);

export const assignAssemblyToWorkPackageFailure = createAction(
  '[Assembly] Assign Assembly To Work Package Failure',
  props<{ error: string }>()
);

export const removeAssemblyFromWorkPackage = createAction(
  '[Assembly] Remove Assembly From Work Package',
  props<{ assemblyId: string }>()
);

export const removeAssemblyFromWorkPackageSuccess = createAction(
  '[Assembly] Remove Assembly From Work Package Success',
  props<{ assemblyId: string }>()
);

export const removeAssemblyFromWorkPackageFailure = createAction(
  '[Assembly] Remove Assembly From Work Package Failure',
  props<{ error: string }>()
);

// ============================================
// WORK PACKAGE CRUD
// ============================================

export const createWorkPackage = createAction(
  '[Assembly] Create Work Package',
  props<{ request: WorkPackageCreateRequest }>()
);

export const createWorkPackageSuccess = createAction(
  '[Assembly] Create Work Package Success',
  props<{ workPackage: IFabItem }>()
);

export const createWorkPackageFailure = createAction(
  '[Assembly] Create Work Package Failure',
  props<{ error: string }>()
);

export const importExternalWorkPackage = createAction(
  '[Assembly] Import External Work Package',
  props<{ workPackage: IFabItem }>()
);

export const updateWorkPackage = createAction(
  '[Assembly] Update Work Package',
  props<{ request: WorkPackageUpdateRequest }>()
);

export const updateWorkPackageSuccess = createAction(
  '[Assembly] Update Work Package Success',
  props<{ workPackage: IFabItem }>()
);

export const updateWorkPackageFailure = createAction(
  '[Assembly] Update Work Package Failure',
  props<{ error: string }>()
);

export const deleteWorkPackage = createAction('[Assembly] Delete Work Package', props<{ workPackageId: string }>());

export const deleteWorkPackageSuccess = createAction(
  '[Assembly] Delete Work Package Success',
  props<{ workPackageId: string }>()
);

export const deleteWorkPackageFailure = createAction(
  '[Assembly] Delete Work Package Failure',
  props<{ error: string }>()
);

// ============================================
// WORK PACKAGE GROUPS
// ============================================

export const createWorkPackageGroup = createAction(
  '[Assembly] Create Work Package Group',
  props<{ workPackageId: string; name: string; assemblyIds: string[]; elementIds: string[] }>()
);

export const createWorkPackageGroupSuccess = createAction(
  '[Assembly] Create Work Package Group Success',
  props<{
    workPackageId: string;
    group: IFabItem;
    assemblyIds: string[];
    elementIds: string[];
  }>()
);

export const createWorkPackageGroupFailure = createAction(
  '[Assembly] Create Work Package Group Failure',
  props<{ error: string }>()
);

export const updateWorkPackageGroup = createAction(
  '[Assembly] Update Work Package Group',
  props<WorkPackageGroupUpdateRequest>()
);

export const updateWorkPackageGroupSuccess = createAction(
  '[Assembly] Update Work Package Group Success',
  props<WorkPackageGroupUpdateRequest>()
);

export const updateWorkPackageGroupFailure = createAction(
  '[Assembly] Update Work Package Group Failure',
  props<{ error: string }>()
);

export const deleteWorkPackageGroup = createAction(
  '[Assembly] Delete Work Package Group',
  props<{ workPackageId: string; groupId: string }>()
);

export const deleteWorkPackageGroupSuccess = createAction(
  '[Assembly] Delete Work Package Group Success',
  props<{ workPackageId: string; groupId: string }>()
);

export const deleteWorkPackageGroupFailure = createAction(
  '[Assembly] Delete Work Package Group Failure',
  props<{ error: string }>()
);

// ============================================
// LOOSE PARTS MANAGEMENT
// ============================================

export const addLoosePartsToWorkPackage = createAction(
  '[Assembly] Add Loose Parts To Work Package',
  props<{ workPackageId: string; elementIds: string[] }>()
);

export const addLoosePartsToWorkPackageSuccess = createAction(
  '[Assembly] Add Loose Parts To Work Package Success',
  props<{ workPackageId: string; elementIds: string[] }>()
);

export const addLoosePartsToWorkPackageFailure = createAction(
  '[Assembly] Add Loose Parts To Work Package Failure',
  props<{ error: string }>()
);

export const removeLoosePartsFromWorkPackage = createAction(
  '[Assembly] Remove Loose Parts From Work Package',
  props<{ workPackageId: string; elementIds: string[] }>()
);

export const removeLoosePartsFromWorkPackageSuccess = createAction(
  '[Assembly] Remove Loose Parts From Work Package Success',
  props<{ workPackageId: string; elementIds: string[] }>()
);

export const removeLoosePartsFromWorkPackageFailure = createAction(
  '[Assembly] Remove Loose Parts From Work Package Failure',
  props<{ error: string }>()
);
