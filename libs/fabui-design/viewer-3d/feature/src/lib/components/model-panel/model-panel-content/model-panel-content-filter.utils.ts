import { BOMCategory, BOMItemStatus } from '../../bom-panel/bom.models';
import {
  ConnectionType,
  Discipline,
  DISCIPLINE_CATEGORIES,
  hasActiveFilters,
  ModelFilterState,
  SystemService,
} from '../filters-tab/filter.models';
import { ModelPanelBomPart } from './model-panel-content.models';

function getDisciplineForCategory(category: string): Discipline | null {
  for (const [discipline, categories] of Object.entries(DISCIPLINE_CATEGORIES)) {
    if (categories.includes(category as BOMCategory)) {
      return discipline as Discipline;
    }
  }
  return null;
}

export function filterModelPanelBomParts(
  parts: ModelPanelBomPart[],
  filterState: ModelFilterState
): ModelPanelBomPart[] {
  return parts.filter((part) => {
    if (filterState.disciplines.length > 0) {
      const category = part.category || part.Category || part.type;
      const partDiscipline = category ? getDisciplineForCategory(String(category)) : null;
      if (!partDiscipline || !filterState.disciplines.includes(partDiscipline)) {
        return false;
      }
    }

    if (filterState.categories.length > 0) {
      const category = part.category || part.Category || part.type;
      if (!category || !filterState.categories.includes(category as BOMCategory)) {
        return false;
      }
    }

    if (filterState.statuses.length > 0) {
      const status = part.status || part.Status;
      if (!status || !filterState.statuses.includes(status as BOMItemStatus)) {
        return false;
      }
    }

    if (filterState.workPackages.length > 0 || filterState.includeUnassignedWorkPackage) {
      const wpId = part.workPackageId || part.workPackageName || part.workPackage;
      const isUnassigned = !wpId;
      if (isUnassigned && !filterState.includeUnassignedWorkPackage) return false;
      if (!isUnassigned && !filterState.workPackages.includes(wpId)) return false;
    }

    if (filterState.assemblies.length > 0 || filterState.includeUnassignedAssembly) {
      const assyId = part.assemblyId || part.assemblyName || part.assembly;
      const isUnassigned = !assyId;
      if (isUnassigned && !filterState.includeUnassignedAssembly) return false;
      if (!isUnassigned && !filterState.assemblies.includes(assyId)) return false;
    }

    if (filterState.floors.length > 0) {
      const floor = part.floor || part.Floor;
      if (!floor || !filterState.floors.includes(floor)) return false;
    }

    if (filterState.areas.length > 0) {
      const area = part.area || part.Area;
      if (!area || !filterState.areas.includes(area)) return false;
    }

    if (filterState.zones.length > 0) {
      const zone = part.zone || part.Zone;
      if (!zone || !filterState.zones.includes(zone)) return false;
    }

    if (filterState.systems.length > 0) {
      const system =
        part.system ||
        part.System ||
        part.systemType ||
        part.properties?.system ||
        part.properties?.System ||
        part.properties?.systemType;
      if (!system || !filterState.systems.includes(String(system) as SystemService)) return false;
    }

    if (filterState.systemNames.length > 0) {
      const systemName =
        part.systemName ||
        (part.properties?.['System Name'] as string | undefined) ||
        (part.properties?.systemName as string | undefined);
      if (!systemName || !filterState.systemNames.includes(String(systemName))) return false;
    }

    if (filterState.materials.length > 0) {
      const material =
        part.material ||
        part.Material ||
        part.materialType ||
        part.properties?.material ||
        part.properties?.Material ||
        part.properties?.materialType ||
        part.properties?.['Dilo material'];

      if (!material) return false;

      const materialStr = String(material).toLowerCase();
      const matches = filterState.materials.some((matType) => {
        const matTypeStr = matType.toLowerCase().replace(' type ', '').replace(' ', '');
        return materialStr.includes(matTypeStr);
      });
      if (!matches) return false;
    }

    if (filterState.sizes.length > 0) {
      const size =
        part.size ||
        part.Size ||
        part.nominalSize ||
        part.nominalDiameter ||
        part.properties?.size ||
        part.properties?.Size ||
        part.properties?.nominalSize ||
        part.properties?.nominalDiameter;
      if (!size || !filterState.sizes.includes(String(size))) return false;
    }

    if (filterState.connectionTypes.length > 0) {
      const connType =
        part.connectionType ||
        part.ConnectionType ||
        part.connection ||
        part.properties?.connectionType ||
        part.properties?.ConnectionType ||
        part.properties?.connection;
      if (!connType || !filterState.connectionTypes.includes(String(connType) as ConnectionType)) return false;
    }

    if (filterState.phases.length > 0) {
      const phase =
        part.phase ||
        part.Phase ||
        part.phaseCode ||
        part.properties?.phase ||
        part.properties?.Phase ||
        part.properties?.phaseCode;
      if (!phase || !filterState.phases.includes(String(phase))) return false;
    }

    if (filterState.spools.length > 0 || filterState.includeUnassignedSpool) {
      const spool =
        part.spool ||
        part.Spool ||
        part.spoolName ||
        part.spoolNumber ||
        part.properties?.spool ||
        part.properties?.Spool ||
        part.properties?.spoolName ||
        part.properties?.spoolNumber;

      const isUnassigned = !spool;
      if (isUnassigned && !filterState.includeUnassignedSpool) return false;
      if (!isUnassigned && !filterState.spools.includes(String(spool))) return false;
    }

    if (filterState.lengthMin !== null || filterState.lengthMax !== null) {
      const length = part.length || part.Length || part.properties?.length || part.properties?.Length;
      if (typeof length !== 'number' || isNaN(length)) return false;
      if (filterState.lengthMin !== null && length < filterState.lengthMin) return false;
      if (filterState.lengthMax !== null && length > filterState.lengthMax) return false;
    }

    return true;
  });
}

/**
 * Collects Revit UniqueIds from filtered BOM rows; the caller resolves them to
 * viewer composite ids via `ViewerIntegrationService.resolveToViewerIds`.
 */
export function getVisibleElementIdsForFilters(parts: ModelPanelBomPart[], filterState: ModelFilterState): string[] {
  const filteredParts = filterModelPanelBomParts(parts, filterState);
  const out: string[] = [];
  const seen = new Set<string>();

  for (const part of filteredParts) {
    const revitIds = part.revitElementIds;
    if (revitIds?.length) {
      for (const id of revitIds) {
        if (id?.trim() && !seen.has(id)) {
          seen.add(id);
          out.push(id);
        }
      }
      continue;
    }
    const fallback = part.id || part.globalId || part.elementId || '';
    if (fallback.trim() && !seen.has(fallback)) {
      seen.add(fallback);
      out.push(fallback);
    }
  }
  return out;
}

export function shouldApplyViewerFilter(filterState: ModelFilterState): boolean {
  return hasActiveFilters(filterState);
}
