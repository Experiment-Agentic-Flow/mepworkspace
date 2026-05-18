import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
  signal,
  effect,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import {
  FilterPanelComponent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterChangeEvent,
  FilterSelectAllEvent,
  RangeFilterChangeEvent,
  ActiveFilterChip as FilterPanelActiveFilterChip,
  BatchFilterApplyEvent,
} from '@hcworkspace/fabui-design/shared/feature';
import {
  ModelFilterState,
  DEFAULT_FILTER_STATE,
  ActiveFilterChip,
  Discipline,
  DISCIPLINE_CATEGORIES,
  ALL_DISCIPLINES,
  ALL_CATEGORIES,
  ALL_STATUSES,
  ALL_SYSTEM_SERVICES,
  ALL_MATERIAL_TYPES,
  ALL_CONNECTION_TYPES,
  SystemService,
  MaterialType,
  ConnectionType,
  FilterOption,
  countActiveFilterCategories,
  hasActiveFilters,
  getDisciplineForCategory,
} from './filter.models';
import { BOMItem, BOMCategory, BOMItemStatus, PropertyValue } from '../../bom-panel/bom.models';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

interface ViewerPartLike extends Partial<Omit<BOMItem, 'properties'>> {
  Category?: string;
  type?: string;
  Type?: string;
  Status?: string;
  Floor?: string;
  Area?: string;
  Zone?: string;
  System?: string;
  system?: string;
  systemName?: string;
  'System Name'?: string;
  Material?: string;
  material?: string;
  Length?: number;
  Size?: string;
  Spool?: string;
  spool?: string;
  workPackage?: string;
  assembly?: string;
  family?: string;
  systemType?: string;
  materialType?: string;
  nominalSize?: string | number;
  nominalDiameter?: string | number;
  spoolName?: string;
  spoolNumber?: string;
  connection?: string;
  connectionType?: string;
  ConnectionType?: string;
  phase?: string;
  Phase?: string;
  phaseCode?: string;
  properties?: Record<string, PropertyValue>;
}

@Component({
  selector: 'fabui-filters-tab',
  standalone: true,
  imports: [CommonModule, FilterPanelComponent, ModusWcIconComponent],
  templateUrl: './filters-tab.component.html',
  styleUrls: ['./filters-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiltersTabComponent {
  /** When false, show the same fabrication-schedule placeholder as the BOM panel (no Corsa schedule). */
  readonly fabricationBomAllowed = input<boolean>(true);

  // Inputs
  readonly bomParts = input<ViewerPartLike[]>([]); // BOM items or viewer objects
  readonly workPackages = input<IFabItem[]>([]);
  readonly assemblies = input<IFabItem[]>([]);
  readonly filterState = input<ModelFilterState>(DEFAULT_FILTER_STATE);

  // Outputs
  readonly filterChanged = output<ModelFilterState>();

  // Main search for filtering sections
  readonly mainSearchTerm = signal<string>('');

  // Pending filter state for cascading UI (updates immediately, before Apply is clicked)
  // This allows cascading filters to work in real-time while keeping batch mode enabled
  readonly pendingFilterState = signal<ModelFilterState>(DEFAULT_FILTER_STATE);

  // Track if we have pending changes (different from applied state)
  readonly hasPendingChanges = computed(() => {
    const pending = this.pendingFilterState();
    const applied = this.filterState();
    return JSON.stringify(pending) !== JSON.stringify(applied);
  });

  // Computed: Selected work packages including unassigned (uses pending state for UI)
  readonly selectedWorkPackageValues = computed(() => {
    const state = this.pendingFilterState();
    const values = [...state.workPackages];
    if (state.includeUnassignedWorkPackage) {
      values.push('__unassigned__');
    }
    return values;
  });

  // Computed: Selected assemblies including unassigned (uses pending state for UI)
  readonly selectedAssemblyValues = computed(() => {
    const state = this.pendingFilterState();
    const values = [...state.assemblies];
    if (state.includeUnassignedAssembly) {
      values.push('__unassigned__');
    }
    return values;
  });

  // Helper: Extract category from part (supports multiple property names and familyName inference)
  private getCategoryFromPart(part: ViewerPartLike): BOMCategory | null {
    // Try direct category properties first
    const category =
      part.category ||
      part.Category ||
      part.type ||
      part.properties?.category ||
      part.properties?.Category ||
      part.properties?.Type ||
      part.properties?.type;

    if (category && ALL_CATEGORIES.includes(category as BOMCategory)) {
      return category as BOMCategory;
    }

    // Try to infer from familyName
    const familyName = String(part.familyName || part.family || part.properties?.FamilyName || '').toLowerCase();
    if (familyName) {
      // Simple inference based on common family name patterns
      if (familyName.includes('pipe') || familyName.includes('tube')) return 'Pipe';
      if (familyName.includes('fitting') || familyName.includes('elbow') || familyName.includes('tee'))
        return 'Fitting';
      if (familyName.includes('valve')) return 'Valve';
      if (familyName.includes('flange')) return 'Flange';
      if (familyName.includes('support') || familyName.includes('hanger')) return 'Support';
      if (familyName.includes('duct')) return 'Ductwork';
      if (familyName.includes('column')) return 'Structural Column';
      if (familyName.includes('beam') || familyName.includes('framing')) return 'Structural Framing';
      if (familyName.includes('electrical') || familyName.includes('conduit')) return 'Electrical';
    }

    return null;
  }

  /**
   * Get parts filtered by all filters except the specified one.
   * This allows each filter to see what options are available based on other selections.
   * Uses pendingFilterState to enable real-time cascading before Apply is clicked.
   */
  private getPartsExcludingFilter(excludeFilter: string): ViewerPartLike[] {
    let parts = this.bomParts();
    const state = this.pendingFilterState(); // Use pending state for cascading

    // Apply discipline filter (unless excluded)
    if (excludeFilter !== 'discipline' && state.disciplines.length > 0) {
      const allowedCategories: BOMCategory[] = [];
      state.disciplines.forEach((d) => {
        allowedCategories.push(...DISCIPLINE_CATEGORIES[d]);
      });
      parts = parts.filter((part) => {
        const category = this.getCategoryFromPart(part);
        return category && allowedCategories.includes(category);
      });
    }

    // Apply category filter (unless excluded)
    if (excludeFilter !== 'category' && state.categories.length > 0) {
      parts = parts.filter((part) => {
        const category = this.getCategoryFromPart(part);
        return category && state.categories.includes(category);
      });
    }

    // Apply status filter (unless excluded)
    if (excludeFilter !== 'status' && state.statuses.length > 0) {
      parts = parts.filter((part) => {
        const status = part.status || part.Status || part.properties?.status || part.properties?.Status;
        return status && state.statuses.includes(status as BOMItemStatus);
      });
    }

    // Apply work package filter (unless excluded)
    if (excludeFilter !== 'workPackage' && (state.workPackages.length > 0 || state.includeUnassignedWorkPackage)) {
      parts = parts.filter((part) => {
        const wpId = part.workPackageName || part.workPackage || part.workPackageId;
        const isUnassigned = !wpId;
        if (isUnassigned) {
          return state.includeUnassignedWorkPackage;
        }
        return state.workPackages.includes(wpId);
      });
    }

    // Apply assembly filter (unless excluded)
    if (excludeFilter !== 'assembly' && (state.assemblies.length > 0 || state.includeUnassignedAssembly)) {
      parts = parts.filter((part) => {
        const assyId = part.assemblyName || part.assembly || part.assemblyId;
        const isUnassigned = !assyId;
        if (isUnassigned) {
          return state.includeUnassignedAssembly;
        }
        return state.assemblies.includes(assyId);
      });
    }

    // Apply floor filter (unless excluded)
    if (excludeFilter !== 'floor' && state.floors.length > 0) {
      parts = parts.filter((part) => {
        const floor =
          part.floor ||
          part.Floor ||
          part.properties?.floor ||
          part.properties?.Floor ||
          part.properties?.Level ||
          part.properties?.level;
        return floor && state.floors.includes(String(floor));
      });
    }

    // Apply area filter (unless excluded)
    if (excludeFilter !== 'area' && state.areas.length > 0) {
      parts = parts.filter((part) => {
        const area = part.area || part.Area || part.properties?.area || part.properties?.Area;
        return area && state.areas.includes(String(area));
      });
    }

    // Apply zone filter (unless excluded)
    if (excludeFilter !== 'zone' && state.zones.length > 0) {
      parts = parts.filter((part) => {
        const zone = part.zone || part.Zone || part.properties?.zone || part.properties?.Zone;
        return zone && state.zones.includes(String(zone));
      });
    }

    // Apply system/service filter (unless excluded)
    if (excludeFilter !== 'system' && state.systems.length > 0) {
      parts = parts.filter((part) => {
        const system =
          part.system ||
          part.System ||
          part.systemType ||
          part.properties?.system ||
          part.properties?.System ||
          part.properties?.systemType;
        return system && state.systems.includes(system as SystemService);
      });
    }

    // Apply system name filter (unless excluded)
    if (excludeFilter !== 'systemName' && state.systemNames.length > 0) {
      parts = parts.filter((part) => {
        const systemName =
          part.systemName ||
          part['System Name'] ||
          (part.properties?.['System Name'] as string | undefined) ||
          (part.properties?.systemName as string | undefined);
        return systemName && state.systemNames.includes(String(systemName));
      });
    }

    // Apply material filter (unless excluded)
    if (excludeFilter !== 'material' && state.materials.length > 0) {
      parts = parts.filter((part) => {
        const material =
          part.material ||
          part.Material ||
          part.materialType ||
          part.properties?.material ||
          part.properties?.Material ||
          part.properties?.materialType ||
          part.properties?.['Dilo material'];
        if (material) {
          const materialStr = String(material).toLowerCase();
          return state.materials.some((matType) =>
            materialStr.includes(matType.toLowerCase().replace(' type ', '').replace(' ', ''))
          );
        }
        return false;
      });
    }

    // Apply size filter (unless excluded)
    if (excludeFilter !== 'size' && state.sizes.length > 0) {
      parts = parts.filter((part) => {
        const size =
          part.size ||
          part.Size ||
          part.nominalSize ||
          part.nominalDiameter ||
          part.properties?.size ||
          part.properties?.Size ||
          part.properties?.nominalSize ||
          part.properties?.nominalDiameter;
        return size && state.sizes.includes(String(size));
      });
    }

    // Apply connection type filter (unless excluded)
    if (excludeFilter !== 'connectionType' && state.connectionTypes.length > 0) {
      parts = parts.filter((part) => {
        const connType =
          part.connectionType ||
          part.ConnectionType ||
          part.connection ||
          part.properties?.connectionType ||
          part.properties?.ConnectionType ||
          part.properties?.connection;
        return connType && state.connectionTypes.includes(connType as ConnectionType);
      });
    }

    // Apply phase filter (unless excluded)
    if (excludeFilter !== 'phase' && state.phases.length > 0) {
      parts = parts.filter((part) => {
        const phase =
          part.phase ||
          part.Phase ||
          part.phaseCode ||
          part.properties?.phase ||
          part.properties?.Phase ||
          part.properties?.phaseCode;
        return phase && state.phases.includes(String(phase));
      });
    }

    // Apply spool filter (unless excluded)
    if (excludeFilter !== 'spool' && (state.spools.length > 0 || state.includeUnassignedSpool)) {
      parts = parts.filter((part) => {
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
        if (isUnassigned) {
          return state.includeUnassignedSpool;
        }
        return state.spools.includes(String(spool));
      });
    }

    // Apply length filter (unless excluded)
    if (excludeFilter !== 'length' && (state.lengthMin !== null || state.lengthMax !== null)) {
      parts = parts.filter((part) => {
        const length = part.length || part.Length || part.properties?.length || part.properties?.Length;
        if (typeof length !== 'number' || isNaN(length)) {
          return false;
        }
        if (state.lengthMin !== null && length < state.lengthMin) {
          return false;
        }
        if (state.lengthMax !== null && length > state.lengthMax) {
          return false;
        }
        return true;
      });
    }

    return parts;
  }

  // Computed: Extract unique values from BOM data (cascading filters)
  readonly disciplineOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('discipline');
    const counts = new Map<Discipline, number>();

    // Count items per discipline
    parts.forEach((part) => {
      const category = this.getCategoryFromPart(part);
      if (category) {
        // Find discipline for this category
        for (const [discipline, categories] of Object.entries(DISCIPLINE_CATEGORIES)) {
          if (categories.includes(category)) {
            counts.set(discipline as Discipline, (counts.get(discipline as Discipline) || 0) + 1);
            break;
          }
        }
      }
    });

    // Only show disciplines that have items in the filtered dataset
    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([discipline, count]) => ({
        value: discipline,
        label: discipline,
        count,
      }));
  });

  readonly categoryOptions = computed<FilterOption[]>(() => {
    const state = this.filterState();
    const parts = this.getPartsExcludingFilter('category');
    const counts = new Map<BOMCategory, number>();

    // If disciplines are selected, only consider categories that belong to those disciplines
    let allowedCategories: BOMCategory[] | null = null;
    if (state.disciplines.length > 0) {
      allowedCategories = [];
      state.disciplines.forEach((d) => {
        allowedCategories!.push(...DISCIPLINE_CATEGORIES[d]);
      });
    }

    parts.forEach((part) => {
      const category = this.getCategoryFromPart(part);
      if (category) {
        // Only count categories that are allowed (if disciplines are selected)
        if (!allowedCategories || allowedCategories.includes(category)) {
          counts.set(category, (counts.get(category) || 0) + 1);
        }
      }
    });

    // Only show categories that have items in the filtered dataset
    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([category, count]) => ({
        value: category,
        label: category,
        count,
      }));
  });

  readonly statusOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('status');
    const counts = new Map<BOMItemStatus, number>();

    parts.forEach((part) => {
      const status = part.status || part.Status || part.properties?.status || part.properties?.Status;
      if (status && ALL_STATUSES.includes(status as BOMItemStatus)) {
        counts.set(status as BOMItemStatus, (counts.get(status as BOMItemStatus) || 0) + 1);
      }
    });

    // Only show statuses that have items in the filtered dataset
    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([status, count]) => ({
        value: status,
        label: this.formatStatus(status),
        count,
      }));
  });

  readonly workPackageOptions = computed<FilterOption[]>(() => {
    const wps = this.workPackages();
    const parts = this.getPartsExcludingFilter('workPackage');
    const counts = new Map<string, number>();

    // Count items per work package
    parts.forEach((part) => {
      const wpName = part.workPackageName || part.workPackage || part.workPackageId;
      if (wpName) {
        counts.set(wpName, (counts.get(wpName) || 0) + 1);
      }
    });

    const unassignedCount = parts.filter((part) => {
      const wpName = part.workPackageName || part.workPackage || part.workPackageId;
      return !wpName;
    }).length;

    const options: FilterOption[] = wps
      .map((wp) => ({
        value: wp.id,
        label: wp.name,
        count: counts.get(wp.id) || counts.get(wp.name) || 0,
      }))
      .filter((opt) => opt.count > 0);

    if (unassignedCount > 0) {
      options.unshift({
        value: '__unassigned__',
        label: 'Unassigned',
        count: unassignedCount,
      });
    }

    return options;
  });

  readonly assemblyOptions = computed<FilterOption[]>(() => {
    const assemblies = this.assemblies();
    const parts = this.getPartsExcludingFilter('assembly');
    const counts = new Map<string, number>();

    // Count items per assembly
    parts.forEach((part) => {
      const assemblyName = part.assemblyName || part.assembly || part.assemblyId;
      if (assemblyName) {
        counts.set(assemblyName, (counts.get(assemblyName) || 0) + 1);
      }
    });

    const unassignedCount = parts.filter((part) => {
      const assemblyName = part.assemblyName || part.assembly || part.assemblyId;
      return !assemblyName;
    }).length;

    const options: FilterOption[] = assemblies
      .map((assy) => ({
        value: assy.id,
        label: assy.name,
        count: counts.get(assy.id) || counts.get(assy.name) || 0,
      }))
      .filter((opt) => opt.count > 0);

    if (unassignedCount > 0) {
      options.unshift({
        value: '__unassigned__',
        label: 'Unassigned',
        count: unassignedCount,
      });
    }

    return options;
  });

  readonly floorOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('floor');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const floor =
        part.floor ||
        part.Floor ||
        part.properties?.floor ||
        part.properties?.Floor ||
        part.properties?.Level ||
        part.properties?.level;
      if (floor) {
        counts.set(String(floor), (counts.get(String(floor)) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  readonly areaOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('area');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const area = part.area || part.Area || part.properties?.area || part.properties?.Area;
      if (area) {
        counts.set(String(area), (counts.get(String(area)) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  readonly zoneOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('zone');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const zone = part.zone || part.Zone || part.properties?.zone || part.properties?.Zone;
      if (zone) {
        counts.set(String(zone), (counts.get(String(zone)) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  // System/Service Options
  readonly systemOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('system');
    const counts = new Map<SystemService, number>();

    parts.forEach((part) => {
      const system =
        part.system ||
        part.System ||
        part.systemType ||
        part.properties?.system ||
        part.properties?.System ||
        part.properties?.systemType;
      if (system && ALL_SYSTEM_SERVICES.includes(system as SystemService)) {
        counts.set(system as SystemService, (counts.get(system as SystemService) || 0) + 1);
      }
    });

    // Only show systems that have items in the filtered dataset
    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([system, count]) => ({
        value: system,
        label: system,
        count,
      }));
  });

  // System Name Options (extract distinct per-instance "System Name" values from BOM data)
  readonly systemNameOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('systemName');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const systemName =
        part.systemName ||
        part['System Name'] ||
        (part.properties?.['System Name'] as string | undefined) ||
        (part.properties?.systemName as string | undefined);
      if (systemName) {
        const key = String(systemName);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  });

  // Material Options
  readonly materialOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('material');
    const counts = new Map<MaterialType, number>();

    parts.forEach((part) => {
      const material =
        part.material ||
        part.Material ||
        part.materialType ||
        part.properties?.material ||
        part.properties?.Material ||
        part.properties?.materialType ||
        part.properties?.['Dilo material'];
      if (material) {
        // Try to match material to known types
        const materialStr = String(material).toLowerCase();
        for (const matType of ALL_MATERIAL_TYPES) {
          if (materialStr.includes(matType.toLowerCase().replace(' type ', '').replace(' ', ''))) {
            counts.set(matType, (counts.get(matType) || 0) + 1);
            break;
          }
        }
      }
    });

    // Only show materials that have items in the filtered dataset
    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([material, count]) => ({
        value: material,
        label: material,
        count,
      }));
  });

  // Size Options (extract unique sizes from data)
  readonly sizeOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('size');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const size =
        part.size ||
        part.Size ||
        part.nominalSize ||
        part.nominalDiameter ||
        part.properties?.size ||
        part.properties?.Size ||
        part.properties?.nominalSize ||
        part.properties?.nominalDiameter;
      if (size) {
        const sizeStr = String(size);
        counts.set(sizeStr, (counts.get(sizeStr) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => {
        // Try to sort by numeric value if possible
        const aNum = parseFloat(a.value);
        const bNum = parseFloat(b.value);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return aNum - bNum;
        }
        return a.label.localeCompare(b.label);
      });
  });

  // Connection Type Options
  readonly connectionTypeOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('connectionType');
    const counts = new Map<ConnectionType, number>();

    parts.forEach((part) => {
      const connType =
        part.connectionType ||
        part.ConnectionType ||
        part.connection ||
        part.properties?.connectionType ||
        part.properties?.ConnectionType ||
        part.properties?.connection;
      if (connType && ALL_CONNECTION_TYPES.includes(connType as ConnectionType)) {
        counts.set(connType as ConnectionType, (counts.get(connType as ConnectionType) || 0) + 1);
      }
    });

    // Only show connection types that have items in the filtered dataset
    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([connType, count]) => ({
        value: connType,
        label: connType,
        count,
      }));
  });

  // Phase Options
  readonly phaseOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('phase');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const phase =
        part.phase ||
        part.Phase ||
        part.phaseCode ||
        part.properties?.phase ||
        part.properties?.Phase ||
        part.properties?.phaseCode;
      if (phase) {
        counts.set(String(phase), (counts.get(String(phase)) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  // Spool Options
  readonly spoolOptions = computed<FilterOption[]>(() => {
    const parts = this.getPartsExcludingFilter('spool');
    const counts = new Map<string, number>();

    parts.forEach((part) => {
      const spool =
        part.spool ||
        part.Spool ||
        part.spoolName ||
        part.spoolNumber ||
        part.properties?.spool ||
        part.properties?.Spool ||
        part.properties?.spoolName ||
        part.properties?.spoolNumber;
      if (spool) {
        counts.set(String(spool), (counts.get(String(spool)) || 0) + 1);
      }
    });

    const unassignedCount = parts.filter((part) => {
      const spool =
        part.spool ||
        part.Spool ||
        part.spoolName ||
        part.spoolNumber ||
        part.properties?.spool ||
        part.properties?.Spool ||
        part.properties?.spoolName ||
        part.properties?.spoolNumber;
      return !spool;
    }).length;

    const options: FilterOption[] = Array.from(counts.entries())
      .filter(([_, count]) => count > 0)
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));

    if (unassignedCount > 0) {
      options.unshift({
        value: '__unassigned__',
        label: 'Unassigned',
        count: unassignedCount,
      });
    }

    return options;
  });

  // Computed: Selected spool values including unassigned (uses pending state for UI)
  readonly selectedSpoolValues = computed(() => {
    const state = this.pendingFilterState();
    const values = [...state.spools];
    if (state.includeUnassignedSpool) {
      values.push('__unassigned__');
    }
    return values;
  });

  // Computed: Length range from BOM data (for min/max bounds)
  readonly lengthRange = computed<{ min: number; max: number }>(() => {
    const parts = this.getPartsExcludingFilter('length');
    let min = Infinity;
    let max = -Infinity;

    parts.forEach((part) => {
      const length = part.length || part.Length || part.properties?.length || part.properties?.Length;
      if (typeof length === 'number' && !isNaN(length)) {
        if (length < min) min = length;
        if (length > max) max = length;
      }
    });

    // Default range if no data found
    if (min === Infinity || max === -Infinity) {
      return { min: 0, max: 100 };
    }

    return { min: Math.floor(min), max: Math.ceil(max) };
  });

  // Check if length data exists in the BOM parts
  readonly hasLengthData = computed<boolean>(() => {
    const parts = this.getPartsExcludingFilter('length');
    return parts.some((part) => {
      const length = part.length || part.Length || part.properties?.length || part.properties?.Length;
      return typeof length === 'number' && !isNaN(length);
    });
  });

  // Check if length filter is active (uses pending state for UI)
  readonly lengthFilterActive = computed<boolean>(() => {
    const state = this.pendingFilterState();
    return state.lengthMin !== null || state.lengthMax !== null;
  });

  // Computed: Active filter chips for config (maps to FilterPanelActiveFilterChip with sectionId)
  // Uses APPLIED state so active filters bar only updates when Apply is clicked
  readonly appliedActiveChipsForConfig = computed<FilterPanelActiveFilterChip[]>(() => {
    const state = this.filterState(); // Use applied state, not pending
    const chips: FilterPanelActiveFilterChip[] = [];

    // Discipline chips
    state.disciplines.forEach((d) => {
      chips.push({
        id: `discipline-${d}`,
        sectionId: 'discipline',
        value: d,
        displayLabel: d,
        color: 'primary',
      });
    });

    // Category chips
    state.categories.forEach((c) => {
      chips.push({
        id: `category-${c}`,
        sectionId: 'category',
        value: c,
        displayLabel: c,
        color: 'secondary',
      });
    });

    // Status chips
    state.statuses.forEach((s) => {
      chips.push({
        id: `status-${s}`,
        sectionId: 'status',
        value: s,
        displayLabel: this.formatStatus(s),
        color: this.getStatusColor(s),
      });
    });

    // Work Package chips
    state.workPackages.forEach((wp) => {
      const wpLabel = wp === '__unassigned__' ? 'Unassigned' : this.getWorkPackageLabel(wp);
      chips.push({
        id: `wp-${wp}`,
        sectionId: 'workPackage',
        value: wp,
        displayLabel: wpLabel,
        color: 'secondary',
      });
    });

    if (state.includeUnassignedWorkPackage) {
      chips.push({
        id: 'wp-unassigned',
        sectionId: 'workPackage',
        value: '__unassigned__',
        displayLabel: 'Unassigned',
        color: 'secondary',
      });
    }

    // Assembly chips
    state.assemblies.forEach((assy) => {
      const assyLabel = assy === '__unassigned__' ? 'Unassigned' : this.getAssemblyLabel(assy);
      chips.push({
        id: `assy-${assy}`,
        sectionId: 'assembly',
        value: assy,
        displayLabel: assyLabel,
        color: 'secondary',
      });
    });

    if (state.includeUnassignedAssembly) {
      chips.push({
        id: 'assy-unassigned',
        sectionId: 'assembly',
        value: '__unassigned__',
        displayLabel: 'Unassigned',
        color: 'secondary',
      });
    }

    // Location chips
    state.floors.forEach((floor) => {
      chips.push({
        id: `floor-${floor}`,
        sectionId: 'floor',
        value: floor,
        displayLabel: `Floor: ${floor}`,
        color: 'tertiary',
      });
    });

    state.areas.forEach((area) => {
      chips.push({
        id: `area-${area}`,
        sectionId: 'area',
        value: area,
        displayLabel: `Area: ${area}`,
        color: 'tertiary',
      });
    });

    state.zones.forEach((zone) => {
      chips.push({
        id: `zone-${zone}`,
        sectionId: 'zone',
        value: zone,
        displayLabel: `Zone: ${zone}`,
        color: 'tertiary',
      });
    });

    // System/Service chips
    state.systems.forEach((system) => {
      chips.push({
        id: `system-${system}`,
        sectionId: 'system',
        value: system,
        displayLabel: system,
        color: 'primary',
      });
    });

    // System Name chips
    state.systemNames.forEach((systemName) => {
      chips.push({
        id: `systemName-${systemName}`,
        sectionId: 'systemName',
        value: systemName,
        displayLabel: `System: ${systemName}`,
        color: 'primary',
      });
    });

    // Material chips
    state.materials.forEach((material) => {
      chips.push({
        id: `material-${material}`,
        sectionId: 'material',
        value: material,
        displayLabel: material,
        color: 'secondary',
      });
    });

    // Size chips
    state.sizes.forEach((size) => {
      chips.push({
        id: `size-${size}`,
        sectionId: 'size',
        value: size,
        displayLabel: `Size: ${size}`,
        color: 'tertiary',
      });
    });

    // Connection Type chips
    state.connectionTypes.forEach((connType) => {
      chips.push({
        id: `connectionType-${connType}`,
        sectionId: 'connectionType',
        value: connType,
        displayLabel: connType,
        color: 'primary',
      });
    });

    // Phase chips
    state.phases.forEach((phase) => {
      chips.push({
        id: `phase-${phase}`,
        sectionId: 'phase',
        value: phase,
        displayLabel: `Phase: ${phase}`,
        color: 'tertiary',
      });
    });

    // Spool chips
    state.spools.forEach((spool) => {
      chips.push({
        id: `spool-${spool}`,
        sectionId: 'spool',
        value: spool,
        displayLabel: `Spool: ${spool}`,
        color: 'secondary',
      });
    });

    if (state.includeUnassignedSpool) {
      chips.push({
        id: 'spool-__unassigned__',
        sectionId: 'spool',
        value: '__unassigned__',
        displayLabel: 'Spool: Unassigned',
        color: 'secondary',
      });
    }

    // Length range chip
    if (state.lengthMin !== null || state.lengthMax !== null) {
      const minLabel = state.lengthMin !== null ? state.lengthMin.toString() : '*';
      const maxLabel = state.lengthMax !== null ? state.lengthMax.toString() : '*';
      chips.push({
        id: 'length-range',
        sectionId: 'length',
        value: `${minLabel}-${maxLabel}`,
        displayLabel: `Length: ${minLabel} - ${maxLabel} ft`,
        color: 'tertiary',
      });
    }

    return chips;
  });

  // Computed: Active filter chips (uses applied state - only updates when Apply is clicked)
  // This uses the local ActiveFilterChip interface with 'category' for internal use
  readonly activeChips = computed<ActiveFilterChip[]>(() => {
    const state = this.filterState(); // Use applied state, not pending
    const chips: ActiveFilterChip[] = [];

    // Discipline chips
    state.disciplines.forEach((d) => {
      chips.push({
        id: `discipline-${d}`,
        category: 'discipline',
        value: d,
        displayLabel: d,
        color: 'primary',
      });
    });

    // Status chips
    state.statuses.forEach((s) => {
      chips.push({
        id: `status-${s}`,
        category: 'status',
        value: s,
        displayLabel: this.formatStatus(s),
        color: this.getStatusColor(s),
      });
    });

    // Work Package chips
    state.workPackages.forEach((wp) => {
      const wpLabel = wp === '__unassigned__' ? 'Unassigned' : this.getWorkPackageLabel(wp);
      chips.push({
        id: `wp-${wp}`,
        category: 'workPackage',
        value: wp,
        displayLabel: wpLabel,
        color: 'secondary',
      });
    });

    if (state.includeUnassignedWorkPackage) {
      chips.push({
        id: 'wp-unassigned',
        category: 'workPackage',
        value: '__unassigned__',
        displayLabel: 'Unassigned',
        color: 'secondary',
      });
    }

    // Assembly chips
    state.assemblies.forEach((assy) => {
      const assyLabel = assy === '__unassigned__' ? 'Unassigned' : this.getAssemblyLabel(assy);
      chips.push({
        id: `assy-${assy}`,
        category: 'assembly',
        value: assy,
        displayLabel: assyLabel,
        color: 'secondary',
      });
    });

    if (state.includeUnassignedAssembly) {
      chips.push({
        id: 'assy-unassigned',
        category: 'assembly',
        value: '__unassigned__',
        displayLabel: 'Unassigned',
        color: 'secondary',
      });
    }

    // Location chips
    state.floors.forEach((floor) => {
      chips.push({
        id: `floor-${floor}`,
        category: 'floor',
        value: floor,
        displayLabel: `Floor: ${floor}`,
        color: 'tertiary',
      });
    });

    state.areas.forEach((area) => {
      chips.push({
        id: `area-${area}`,
        category: 'area',
        value: area,
        displayLabel: `Area: ${area}`,
        color: 'tertiary',
      });
    });

    state.zones.forEach((zone) => {
      chips.push({
        id: `zone-${zone}`,
        category: 'zone',
        value: zone,
        displayLabel: `Zone: ${zone}`,
        color: 'tertiary',
      });
    });

    // System/Service chips
    state.systems.forEach((system) => {
      chips.push({
        id: `system-${system}`,
        category: 'system',
        value: system,
        displayLabel: system,
        color: 'primary',
      });
    });

    // System Name chips
    state.systemNames.forEach((systemName) => {
      chips.push({
        id: `systemName-${systemName}`,
        category: 'systemName',
        value: systemName,
        displayLabel: `System: ${systemName}`,
        color: 'primary',
      });
    });

    // Material chips
    state.materials.forEach((material) => {
      chips.push({
        id: `material-${material}`,
        category: 'material',
        value: material,
        displayLabel: material,
        color: 'secondary',
      });
    });

    // Size chips
    state.sizes.forEach((size) => {
      chips.push({
        id: `size-${size}`,
        category: 'size',
        value: size,
        displayLabel: `Size: ${size}`,
        color: 'tertiary',
      });
    });

    // Connection Type chips
    state.connectionTypes.forEach((connType) => {
      chips.push({
        id: `connectionType-${connType}`,
        category: 'connectionType',
        value: connType,
        displayLabel: connType,
        color: 'primary',
      });
    });

    // Phase chips
    state.phases.forEach((phase) => {
      chips.push({
        id: `phase-${phase}`,
        category: 'phase',
        value: phase,
        displayLabel: `Phase: ${phase}`,
        color: 'tertiary',
      });
    });

    // Spool chips
    state.spools.forEach((spool) => {
      chips.push({
        id: `spool-${spool}`,
        category: 'spool',
        value: spool,
        displayLabel: `Spool: ${spool}`,
        color: 'secondary',
      });
    });

    if (state.includeUnassignedSpool) {
      chips.push({
        id: 'spool-__unassigned__',
        category: 'spool',
        value: '__unassigned__',
        displayLabel: 'Spool: Unassigned',
        color: 'secondary',
      });
    }

    // Length range chip
    if (state.lengthMin !== null || state.lengthMax !== null) {
      const minLabel = state.lengthMin !== null ? state.lengthMin.toString() : '*';
      const maxLabel = state.lengthMax !== null ? state.lengthMax.toString() : '*';
      chips.push({
        id: 'length-range',
        category: 'length',
        value: `${minLabel}-${maxLabel}`,
        displayLabel: `Length: ${minLabel} - ${maxLabel} ft`,
        color: 'tertiary',
      });
    }

    return chips;
  });

  // Computed: Filter panel configuration
  // Uses pendingFilterState for selectedValues to enable real-time cascading UI
  readonly filterPanelConfig = computed<FilterPanelConfig>(() => {
    const state = this.pendingFilterState(); // Use pending state for UI
    const sections: FilterSectionConfig[] = [];

    // Discipline Section
    if (this.disciplineOptions().length > 0) {
      sections.push({
        id: 'discipline',
        title: 'Discipline',
        options: this.disciplineOptions(),
        selectedValues: state.disciplines,
        showSearch: this.disciplineOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Category Section
    if (this.categoryOptions().length > 0) {
      sections.push({
        id: 'category',
        title: 'Category',
        options: this.categoryOptions(),
        selectedValues: state.categories,
        showSearch: this.categoryOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Status Section
    if (this.statusOptions().length > 0) {
      sections.push({
        id: 'status',
        title: 'Status',
        options: this.statusOptions(),
        selectedValues: state.statuses,
        showSearch: this.statusOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Work Packages Section
    if (this.workPackageOptions().length > 0) {
      sections.push({
        id: 'workPackage',
        title: 'Work Packages',
        options: this.workPackageOptions(),
        selectedValues: this.selectedWorkPackageValues(),
        showSearch: this.workPackageOptions().length > 8,
        expanded: false,
        visible: true,
        unassignedValue: '__unassigned__',
        includeUnassigned: state.includeUnassignedWorkPackage,
      });
    }

    // Assemblies Section
    if (this.assemblyOptions().length > 0) {
      sections.push({
        id: 'assembly',
        title: 'Assemblies',
        options: this.assemblyOptions(),
        selectedValues: this.selectedAssemblyValues(),
        showSearch: this.assemblyOptions().length > 8,
        expanded: false,
        visible: true,
        unassignedValue: '__unassigned__',
        includeUnassigned: state.includeUnassignedAssembly,
      });
    }

    // Location Sections (Floor, Area, Zone)
    if (this.floorOptions().length > 0) {
      sections.push({
        id: 'floor',
        title: 'Floor',
        options: this.floorOptions(),
        selectedValues: state.floors,
        showSearch: this.floorOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    if (this.areaOptions().length > 0) {
      sections.push({
        id: 'area',
        title: 'Area',
        options: this.areaOptions(),
        selectedValues: state.areas,
        showSearch: this.areaOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    if (this.zoneOptions().length > 0) {
      sections.push({
        id: 'zone',
        title: 'Zone',
        options: this.zoneOptions(),
        selectedValues: state.zones,
        showSearch: this.zoneOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // System/Service Section
    if (this.systemOptions().length > 0) {
      sections.push({
        id: 'system',
        title: 'System/Service',
        options: this.systemOptions(),
        selectedValues: state.systems,
        showSearch: this.systemOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // System Name Section (per-instance, e.g. "HWS 20")
    if (this.systemNameOptions().length > 0) {
      sections.push({
        id: 'systemName',
        title: 'System Name',
        options: this.systemNameOptions(),
        selectedValues: state.systemNames,
        showSearch: this.systemNameOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Material Section
    if (this.materialOptions().length > 0) {
      sections.push({
        id: 'material',
        title: 'Material',
        options: this.materialOptions(),
        selectedValues: state.materials,
        showSearch: this.materialOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Size Section
    if (this.sizeOptions().length > 0) {
      sections.push({
        id: 'size',
        title: 'Size',
        options: this.sizeOptions(),
        selectedValues: state.sizes,
        showSearch: this.sizeOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Connection Type Section
    if (this.connectionTypeOptions().length > 0) {
      sections.push({
        id: 'connectionType',
        title: 'Connection Type',
        options: this.connectionTypeOptions(),
        selectedValues: state.connectionTypes,
        showSearch: this.connectionTypeOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Phase Section
    if (this.phaseOptions().length > 0) {
      sections.push({
        id: 'phase',
        title: 'Phase',
        options: this.phaseOptions(),
        selectedValues: state.phases,
        showSearch: this.phaseOptions().length > 8,
        expanded: false,
        visible: true,
      });
    }

    // Spool Section
    if (this.spoolOptions().length > 0) {
      sections.push({
        id: 'spool',
        title: 'Spool',
        options: this.spoolOptions(),
        selectedValues: this.selectedSpoolValues(),
        showSearch: this.spoolOptions().length > 8,
        expanded: false,
        visible: true,
        unassignedValue: '__unassigned__',
        includeUnassigned: state.includeUnassignedSpool,
      });
    }

    // Length Section (Range filter with feet-inches mode)
    if (this.hasLengthData()) {
      const range = this.lengthRange();
      sections.push({
        id: 'length',
        title: 'Length',
        sectionType: 'range',
        options: [], // Not used for range sections
        selectedValues: [], // Not used for range sections
        rangeMin: range.min,
        rangeMax: range.max,
        currentMin: state.lengthMin, // Use pending state for input UI
        currentMax: state.lengthMax, // Use pending state for input UI
        rangeMode: 'feet-inches', // Use feet-inches input mode
        rangeStep: 1,
        expanded: this.lengthFilterActive(),
        visible: true,
      });
    }

    return {
      sections,
      showActiveFiltersBar: true,
      showFilterSummary: false,
      showQuickFilters: false,
      showFilterPresets: false,
      showMainSearch: true,
      mainSearchPlaceholder: 'Search filters...',
      emptyStateMessage: 'No BOM data available',
      emptyStateHint: 'Load models to see filter options',
      filterPresetsStorageKey: '3d-viewer-filter-presets',
      batchMode: true, // Enabled: Apply button required, cascading uses pendingFilterState
      applyButtonLabel: 'Apply Filters',
      cancelButtonLabel: 'Cancel',
      // Note: activeChips are passed via [appliedActiveChips] input, not through config
      // This ensures they use applied state and don't update until Apply is clicked
      chipColors: {
        status: 'primary',
        discipline: 'secondary',
        workPackage: 'tertiary',
        assembly: 'tertiary',
        floor: 'tertiary',
        area: 'tertiary',
        zone: 'tertiary',
        system: 'primary',
        systemName: 'primary',
        material: 'secondary',
        size: 'tertiary',
        connectionType: 'primary',
        phase: 'tertiary',
        spool: 'secondary',
      },
      labelFormatters: {
        status: (value: string) => this.formatStatus(value as BOMItemStatus),
      },
    };
  });

  private destroyRef = inject(DestroyRef);

  constructor() {
    // Sync pendingFilterState when filterState input changes (e.g., parent resets filters)
    effect(() => {
      const appliedState = this.filterState();
      // Only reset pending state if it differs from the new applied state
      // This prevents infinite loops and preserves pending changes when appropriate
      this.pendingFilterState.set({ ...appliedState });
    });

    // Cleanup on destroy - nothing to clean up now
    this.destroyRef.onDestroy(() => {});
  }

  // Discipline change handler (no auto-selection - cascading filters only)
  // Updates pendingFilterState for immediate cascading UI
  onDisciplineChange(value: string, selected: boolean): void {
    const discipline = value as Discipline;
    const state = this.pendingFilterState();

    let newState: ModelFilterState;

    if (selected) {
      // Only add discipline - categories are NOT auto-selected
      const newDisciplines = [...state.disciplines, discipline];
      newState = {
        ...state,
        disciplines: newDisciplines,
      };
    } else {
      // Remove discipline - categories remain (they'll be filtered by available options)
      const newDisciplines = state.disciplines.filter((d) => d !== discipline);
      newState = {
        ...state,
        disciplines: newDisciplines,
      };
    }

    this.pendingFilterState.set(newState);
  }

  // Category change handler (no discipline coupling)
  // Updates pendingFilterState for immediate cascading UI
  onCategoryChange(category: BOMCategory, selected: boolean): void {
    const state = this.pendingFilterState();
    let newState: ModelFilterState;

    if (selected) {
      const newCategories = [...new Set([...state.categories, category])];
      newState = {
        ...state,
        categories: newCategories,
      };
    } else {
      const newCategories = state.categories.filter((c) => c !== category);
      newState = {
        ...state,
        categories: newCategories,
      };
    }
    this.pendingFilterState.set(newState);
  }

  // Status change handler - updates pendingFilterState
  onStatusChange(status: BOMItemStatus, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, statuses: [...new Set([...state.statuses, status])] }
      : { ...state, statuses: state.statuses.filter((s) => s !== status) };
    this.pendingFilterState.set(newState);
  }

  // Work Package change handler - updates pendingFilterState
  onWorkPackageChange(wpId: string, selected: boolean): void {
    const state = this.pendingFilterState();
    let newState: ModelFilterState;

    if (wpId === '__unassigned__') {
      newState = { ...state, includeUnassignedWorkPackage: selected };
    } else {
      newState = selected
        ? { ...state, workPackages: [...new Set([...state.workPackages, wpId])] }
        : { ...state, workPackages: state.workPackages.filter((wp) => wp !== wpId) };
    }
    this.pendingFilterState.set(newState);
  }

  // Assembly change handler - updates pendingFilterState
  onAssemblyChange(assyId: string, selected: boolean): void {
    const state = this.pendingFilterState();
    let newState: ModelFilterState;

    if (assyId === '__unassigned__') {
      newState = { ...state, includeUnassignedAssembly: selected };
    } else {
      newState = selected
        ? { ...state, assemblies: [...new Set([...state.assemblies, assyId])] }
        : { ...state, assemblies: state.assemblies.filter((assy) => assy !== assyId) };
    }
    this.pendingFilterState.set(newState);
  }

  // Location change handlers - update pendingFilterState
  onFloorChange(floor: string, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, floors: [...new Set([...state.floors, floor])] }
      : { ...state, floors: state.floors.filter((f) => f !== floor) };
    this.pendingFilterState.set(newState);
  }

  onAreaChange(area: string, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, areas: [...new Set([...state.areas, area])] }
      : { ...state, areas: state.areas.filter((a) => a !== area) };
    this.pendingFilterState.set(newState);
  }

  onZoneChange(zone: string, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, zones: [...new Set([...state.zones, zone])] }
      : { ...state, zones: state.zones.filter((z) => z !== zone) };
    this.pendingFilterState.set(newState);
  }

  // System/Service change handler - updates pendingFilterState
  onSystemChange(system: SystemService, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, systems: [...new Set([...state.systems, system])] }
      : { ...state, systems: state.systems.filter((s) => s !== system) };
    this.pendingFilterState.set(newState);
  }

  // System Name change handler - updates pendingFilterState
  onSystemNameChange(systemName: string, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, systemNames: [...new Set([...state.systemNames, systemName])] }
      : { ...state, systemNames: state.systemNames.filter((s) => s !== systemName) };
    this.pendingFilterState.set(newState);
  }

  // Material change handler - updates pendingFilterState
  onMaterialChange(material: MaterialType, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, materials: [...new Set([...state.materials, material])] }
      : { ...state, materials: state.materials.filter((m) => m !== material) };
    this.pendingFilterState.set(newState);
  }

  // Size change handler - updates pendingFilterState
  onSizeChange(size: string, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, sizes: [...new Set([...state.sizes, size])] }
      : { ...state, sizes: state.sizes.filter((s) => s !== size) };
    this.pendingFilterState.set(newState);
  }

  // Connection Type change handler - updates pendingFilterState
  onConnectionTypeChange(connectionType: ConnectionType, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, connectionTypes: [...new Set([...state.connectionTypes, connectionType])] }
      : { ...state, connectionTypes: state.connectionTypes.filter((ct) => ct !== connectionType) };
    this.pendingFilterState.set(newState);
  }

  // Phase change handler - updates pendingFilterState
  onPhaseChange(phase: string, selected: boolean): void {
    const state = this.pendingFilterState();
    const newState = selected
      ? { ...state, phases: [...new Set([...state.phases, phase])] }
      : { ...state, phases: state.phases.filter((p) => p !== phase) };
    this.pendingFilterState.set(newState);
  }

  // Spool change handler - updates pendingFilterState
  onSpoolChange(spool: string, selected: boolean): void {
    const state = this.pendingFilterState();
    let newState: ModelFilterState;

    if (spool === '__unassigned__') {
      newState = {
        ...state,
        includeUnassignedSpool: selected,
      };
    } else {
      const newSpools = selected ? [...new Set([...state.spools, spool])] : state.spools.filter((s) => s !== spool);
      newState = {
        ...state,
        spools: newSpools,
      };
    }

    this.pendingFilterState.set(newState);
  }

  // Length change handlers - update pendingFilterState
  onLengthMinChange(event: CustomEvent): void {
    const value = event.detail?.value ?? null;
    const state = this.pendingFilterState();
    const newState = {
      ...state,
      lengthMin: value,
    };
    this.pendingFilterState.set(newState);
  }

  onLengthMaxChange(event: CustomEvent): void {
    const value = event.detail?.value ?? null;
    const state = this.pendingFilterState();
    const newState = {
      ...state,
      lengthMax: value,
    };
    this.pendingFilterState.set(newState);
  }

  onClearLengthFilter(): void {
    const state = this.pendingFilterState();
    const newState = {
      ...state,
      lengthMin: null,
      lengthMax: null,
    };
    this.pendingFilterState.set(newState);
  }

  // Select All / Deselect All handlers - update pendingFilterState
  onDisciplineSelectAll(): void {
    const state = this.pendingFilterState();
    // Only select all disciplines - categories are NOT auto-selected
    this.pendingFilterState.set({
      ...state,
      disciplines: [...ALL_DISCIPLINES],
    });
  }

  onDisciplineDeselectAll(): void {
    const state = this.pendingFilterState();
    // Only clear disciplines - categories remain
    this.pendingFilterState.set({
      ...state,
      disciplines: [],
    });
  }

  onCategorySelectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      categories: [...ALL_CATEGORIES],
    });
  }

  onCategoryDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      categories: [],
    });
  }

  onStatusSelectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      statuses: [...ALL_STATUSES],
    });
  }

  onStatusDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      statuses: [],
    });
  }

  onWorkPackageSelectAll(): void {
    const state = this.pendingFilterState();
    const allWpIds = this.workPackageOptions().map((opt) => opt.value);

    this.pendingFilterState.set({
      ...state,
      workPackages: allWpIds.filter((id) => id !== '__unassigned__'),
      includeUnassignedWorkPackage: allWpIds.includes('__unassigned__'),
    });
  }

  onWorkPackageDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      workPackages: [],
      includeUnassignedWorkPackage: false,
    });
  }

  onAssemblySelectAll(): void {
    const state = this.pendingFilterState();
    const allAssyIds = this.assemblyOptions().map((opt) => opt.value);

    this.pendingFilterState.set({
      ...state,
      assemblies: allAssyIds.filter((id) => id !== '__unassigned__'),
      includeUnassignedAssembly: allAssyIds.includes('__unassigned__'),
    });
  }

  onAssemblyDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      assemblies: [],
      includeUnassignedAssembly: false,
    });
  }

  // Location filter select all/deselect all handlers - update pendingFilterState
  onFloorSelectAll(): void {
    const state = this.pendingFilterState();
    const allFloors = this.floorOptions().map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      floors: allFloors,
    });
  }

  onFloorDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      floors: [],
    });
  }

  onAreaSelectAll(): void {
    const state = this.pendingFilterState();
    const allAreas = this.areaOptions().map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      areas: allAreas,
    });
  }

  onAreaDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      areas: [],
    });
  }

  onZoneSelectAll(): void {
    const state = this.pendingFilterState();
    const allZones = this.zoneOptions().map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      zones: allZones,
    });
  }

  onZoneDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      zones: [],
    });
  }

  // System Select All / Deselect All - update pendingFilterState
  onSystemSelectAll(): void {
    const state = this.pendingFilterState();
    const allSystems = this.systemOptions().map((opt) => opt.value as SystemService);
    this.pendingFilterState.set({
      ...state,
      systems: allSystems,
    });
  }

  onSystemDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      systems: [],
    });
  }

  // System Name Select All / Deselect All - update pendingFilterState
  onSystemNameSelectAll(): void {
    const state = this.pendingFilterState();
    const allSystemNames = this.systemNameOptions().map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      systemNames: allSystemNames,
    });
  }

  onSystemNameDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      systemNames: [],
    });
  }

  // Material Select All / Deselect All - update pendingFilterState
  onMaterialSelectAll(): void {
    const state = this.pendingFilterState();
    const allMaterials = this.materialOptions().map((opt) => opt.value as MaterialType);
    this.pendingFilterState.set({
      ...state,
      materials: allMaterials,
    });
  }

  onMaterialDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      materials: [],
    });
  }

  // Size Select All / Deselect All - update pendingFilterState
  onSizeSelectAll(): void {
    const state = this.pendingFilterState();
    const allSizes = this.sizeOptions().map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      sizes: allSizes,
    });
  }

  onSizeDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      sizes: [],
    });
  }

  // Connection Type Select All / Deselect All - update pendingFilterState
  onConnectionTypeSelectAll(): void {
    const state = this.pendingFilterState();
    const allConnectionTypes = this.connectionTypeOptions().map((opt) => opt.value as ConnectionType);
    this.pendingFilterState.set({
      ...state,
      connectionTypes: allConnectionTypes,
    });
  }

  onConnectionTypeDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      connectionTypes: [],
    });
  }

  // Phase Select All / Deselect All - update pendingFilterState
  onPhaseSelectAll(): void {
    const state = this.pendingFilterState();
    const allPhases = this.phaseOptions().map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      phases: allPhases,
    });
  }

  onPhaseDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      phases: [],
    });
  }

  // Spool Select All / Deselect All - update pendingFilterState
  onSpoolSelectAll(): void {
    const state = this.pendingFilterState();
    const allSpools = this.spoolOptions()
      .filter((opt) => opt.value !== '__unassigned__')
      .map((opt) => opt.value);
    this.pendingFilterState.set({
      ...state,
      spools: allSpools,
      includeUnassignedSpool: true,
    });
  }

  onSpoolDeselectAll(): void {
    const state = this.pendingFilterState();
    this.pendingFilterState.set({
      ...state,
      spools: [],
      includeUnassignedSpool: false,
    });
  }

  // Filter Panel event handlers
  onFilterPanelChange(event: FilterChangeEvent): void {
    switch (event.sectionId) {
      case 'discipline':
        this.onDisciplineChange(event.value, event.selected);
        break;
      case 'category':
        this.onCategoryChange(event.value as BOMCategory, event.selected);
        break;
      case 'status':
        this.onStatusChange(event.value as BOMItemStatus, event.selected);
        break;
      case 'workPackage':
        this.onWorkPackageChange(event.value, event.selected);
        break;
      case 'assembly':
        this.onAssemblyChange(event.value, event.selected);
        break;
      case 'floor':
        this.onFloorChange(event.value, event.selected);
        break;
      case 'area':
        this.onAreaChange(event.value, event.selected);
        break;
      case 'zone':
        this.onZoneChange(event.value, event.selected);
        break;
      case 'system':
        this.onSystemChange(event.value as SystemService, event.selected);
        break;
      case 'systemName':
        this.onSystemNameChange(event.value, event.selected);
        break;
      case 'material':
        this.onMaterialChange(event.value as MaterialType, event.selected);
        break;
      case 'size':
        this.onSizeChange(event.value, event.selected);
        break;
      case 'connectionType':
        this.onConnectionTypeChange(event.value as ConnectionType, event.selected);
        break;
      case 'phase':
        this.onPhaseChange(event.value, event.selected);
        break;
      case 'spool':
        this.onSpoolChange(event.value, event.selected);
        break;
    }
  }

  onFilterPanelSelectAll(event: FilterSelectAllEvent): void {
    switch (event.sectionId) {
      case 'discipline':
        if (event.selectAll) {
          this.onDisciplineSelectAll();
        } else {
          this.onDisciplineDeselectAll();
        }
        break;
      case 'category':
        if (event.selectAll) {
          this.onCategorySelectAll();
        } else {
          this.onCategoryDeselectAll();
        }
        break;
      case 'status':
        if (event.selectAll) {
          this.onStatusSelectAll();
        } else {
          this.onStatusDeselectAll();
        }
        break;
      case 'workPackage':
        if (event.selectAll) {
          this.onWorkPackageSelectAll();
        } else {
          this.onWorkPackageDeselectAll();
        }
        break;
      case 'assembly':
        if (event.selectAll) {
          this.onAssemblySelectAll();
        } else {
          this.onAssemblyDeselectAll();
        }
        break;
      case 'floor':
        if (event.selectAll) {
          this.onFloorSelectAll();
        } else {
          this.onFloorDeselectAll();
        }
        break;
      case 'area':
        if (event.selectAll) {
          this.onAreaSelectAll();
        } else {
          this.onAreaDeselectAll();
        }
        break;
      case 'zone':
        if (event.selectAll) {
          this.onZoneSelectAll();
        } else {
          this.onZoneDeselectAll();
        }
        break;
      case 'system':
        if (event.selectAll) {
          this.onSystemSelectAll();
        } else {
          this.onSystemDeselectAll();
        }
        break;
      case 'systemName':
        if (event.selectAll) {
          this.onSystemNameSelectAll();
        } else {
          this.onSystemNameDeselectAll();
        }
        break;
      case 'material':
        if (event.selectAll) {
          this.onMaterialSelectAll();
        } else {
          this.onMaterialDeselectAll();
        }
        break;
      case 'size':
        if (event.selectAll) {
          this.onSizeSelectAll();
        } else {
          this.onSizeDeselectAll();
        }
        break;
      case 'connectionType':
        if (event.selectAll) {
          this.onConnectionTypeSelectAll();
        } else {
          this.onConnectionTypeDeselectAll();
        }
        break;
      case 'phase':
        if (event.selectAll) {
          this.onPhaseSelectAll();
        } else {
          this.onPhaseDeselectAll();
        }
        break;
      case 'spool':
        if (event.selectAll) {
          this.onSpoolSelectAll();
        } else {
          this.onSpoolDeselectAll();
        }
        break;
    }
  }

  onFilterPanelChipRemoved(chip: FilterPanelActiveFilterChip): void {
    // Convert FilterPanelActiveFilterChip to our ActiveFilterChip format and handle
    // Apply immediately without requiring "Apply Filters" button (like Clear All)
    if (chip.sectionId === 'length') {
      // Handle length chip removal - clear the range filter
      this.onClearLengthFilter();
    } else {
      this.onFilterPanelChange({
        sectionId: chip.sectionId,
        value: chip.value,
        selected: false,
      });
    }

    // Emit the change immediately so the filter is applied without pressing "Apply Filters"
    this.filterChanged.emit({ ...this.pendingFilterState() });
  }

  onFilterPanelRangeChange(event: RangeFilterChangeEvent): void {
    if (event.sectionId === 'length') {
      // Update pending state for cascading filters (like other filter types)
      // Don't emit directly - let Apply Filters button handle that
      const state = this.pendingFilterState();
      const newState = {
        ...state,
        lengthMin: event.minValue,
        lengthMax: event.maxValue,
      };
      this.pendingFilterState.set(newState);
    }
  }

  onFilterPanelClearAll(): void {
    this.onClearAllFilters();
  }

  // Batch mode handlers
  // When Apply is clicked, emit the current pendingFilterState to the parent
  onBatchFiltersApplied(event: BatchFilterApplyEvent): void {
    // The pendingFilterState already contains all the user's selections
    // (updated in real-time by our event handlers for cascading)
    // Simply emit it to apply the filters to the 3D viewer
    this.filterChanged.emit({ ...this.pendingFilterState() });
  }

  // Helper methods that return new state instead of emitting
  private applyDisciplineChange(state: ModelFilterState, value: string, selected: boolean): ModelFilterState {
    const discipline = value as Discipline;

    if (selected) {
      // Only add discipline - categories are NOT auto-selected
      const newDisciplines = [...state.disciplines, discipline];
      return {
        ...state,
        disciplines: newDisciplines,
      };
    } else {
      // Remove discipline - categories remain
      const newDisciplines = state.disciplines.filter((d) => d !== discipline);
      return {
        ...state,
        disciplines: newDisciplines,
      };
    }
  }

  private applyCategoryChange(state: ModelFilterState, category: BOMCategory, selected: boolean): ModelFilterState {
    if (selected) {
      const newCategories = [...new Set([...state.categories, category])];
      return { ...state, categories: newCategories };
    } else {
      const newCategories = state.categories.filter((c) => c !== category);
      return {
        ...state,
        categories: newCategories,
      };
    }
  }

  private applyStatusChange(state: ModelFilterState, status: BOMItemStatus, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, statuses: [...new Set([...state.statuses, status])] };
    } else {
      return { ...state, statuses: state.statuses.filter((s) => s !== status) };
    }
  }

  private applyWorkPackageChange(state: ModelFilterState, wpId: string, selected: boolean): ModelFilterState {
    if (wpId === '__unassigned__') {
      return { ...state, includeUnassignedWorkPackage: selected };
    } else {
      if (selected) {
        return { ...state, workPackages: [...new Set([...state.workPackages, wpId])] };
      } else {
        return { ...state, workPackages: state.workPackages.filter((wp) => wp !== wpId) };
      }
    }
  }

  private applyAssemblyChange(state: ModelFilterState, assyId: string, selected: boolean): ModelFilterState {
    if (assyId === '__unassigned__') {
      return { ...state, includeUnassignedAssembly: selected };
    } else {
      if (selected) {
        return { ...state, assemblies: [...new Set([...state.assemblies, assyId])] };
      } else {
        return { ...state, assemblies: state.assemblies.filter((assy) => assy !== assyId) };
      }
    }
  }

  private applyFloorChange(state: ModelFilterState, floor: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, floors: [...new Set([...state.floors, floor])] };
    } else {
      return { ...state, floors: state.floors.filter((f) => f !== floor) };
    }
  }

  private applyAreaChange(state: ModelFilterState, area: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, areas: [...new Set([...state.areas, area])] };
    } else {
      return { ...state, areas: state.areas.filter((a) => a !== area) };
    }
  }

  private applyZoneChange(state: ModelFilterState, zone: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, zones: [...new Set([...state.zones, zone])] };
    } else {
      return { ...state, zones: state.zones.filter((z) => z !== zone) };
    }
  }

  private applySystemChange(state: ModelFilterState, system: SystemService, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, systems: [...new Set([...state.systems, system])] };
    } else {
      return { ...state, systems: state.systems.filter((s) => s !== system) };
    }
  }

  private applyMaterialChange(state: ModelFilterState, material: MaterialType, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, materials: [...new Set([...state.materials, material])] };
    } else {
      return { ...state, materials: state.materials.filter((m) => m !== material) };
    }
  }

  private applySizeChange(state: ModelFilterState, size: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, sizes: [...new Set([...state.sizes, size])] };
    } else {
      return { ...state, sizes: state.sizes.filter((s) => s !== size) };
    }
  }

  private applyConnectionTypeChange(
    state: ModelFilterState,
    connectionType: ConnectionType,
    selected: boolean
  ): ModelFilterState {
    if (selected) {
      return { ...state, connectionTypes: [...new Set([...state.connectionTypes, connectionType])] };
    } else {
      return { ...state, connectionTypes: state.connectionTypes.filter((ct) => ct !== connectionType) };
    }
  }

  private applyPhaseChange(state: ModelFilterState, phase: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, phases: [...new Set([...state.phases, phase])] };
    } else {
      return { ...state, phases: state.phases.filter((p) => p !== phase) };
    }
  }

  private applySpoolChange(state: ModelFilterState, spool: string, selected: boolean): ModelFilterState {
    if (spool === '__unassigned__') {
      return { ...state, includeUnassignedSpool: selected };
    } else {
      if (selected) {
        return { ...state, spools: [...new Set([...state.spools, spool])] };
      } else {
        return { ...state, spools: state.spools.filter((s) => s !== spool) };
      }
    }
  }

  // Select All helpers
  private applyDisciplineSelectAll(state: ModelFilterState): ModelFilterState {
    // Only select all disciplines - categories are NOT auto-selected
    return {
      ...state,
      disciplines: [...ALL_DISCIPLINES],
    };
  }

  private applyDisciplineDeselectAll(state: ModelFilterState): ModelFilterState {
    // Only clear disciplines - categories remain
    return {
      ...state,
      disciplines: [],
    };
  }

  private applyCategorySelectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, categories: [...ALL_CATEGORIES] };
  }

  private applyCategoryDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, categories: [] };
  }

  private applyStatusSelectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, statuses: [...ALL_STATUSES] };
  }

  private applyStatusDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, statuses: [] };
  }

  private applyWorkPackageSelectAll(state: ModelFilterState): ModelFilterState {
    const allWpIds = this.workPackageOptions().map((opt) => opt.value);
    return {
      ...state,
      workPackages: allWpIds.filter((id) => id !== '__unassigned__'),
      includeUnassignedWorkPackage: allWpIds.includes('__unassigned__'),
    };
  }

  private applyWorkPackageDeselectAll(state: ModelFilterState): ModelFilterState {
    return {
      ...state,
      workPackages: [],
      includeUnassignedWorkPackage: false,
    };
  }

  private applyAssemblySelectAll(state: ModelFilterState): ModelFilterState {
    const allAssyIds = this.assemblyOptions().map((opt) => opt.value);
    return {
      ...state,
      assemblies: allAssyIds.filter((id) => id !== '__unassigned__'),
      includeUnassignedAssembly: allAssyIds.includes('__unassigned__'),
    };
  }

  private applyAssemblyDeselectAll(state: ModelFilterState): ModelFilterState {
    return {
      ...state,
      assemblies: [],
      includeUnassignedAssembly: false,
    };
  }

  private applyFloorSelectAll(state: ModelFilterState): ModelFilterState {
    const allFloors = this.floorOptions().map((opt) => opt.value);
    return { ...state, floors: allFloors };
  }

  private applyFloorDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, floors: [] };
  }

  private applyAreaSelectAll(state: ModelFilterState): ModelFilterState {
    const allAreas = this.areaOptions().map((opt) => opt.value);
    return { ...state, areas: allAreas };
  }

  private applyAreaDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, areas: [] };
  }

  private applyZoneSelectAll(state: ModelFilterState): ModelFilterState {
    const allZones = this.zoneOptions().map((opt) => opt.value);
    return { ...state, zones: allZones };
  }

  private applyZoneDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, zones: [] };
  }

  private applySystemSelectAll(state: ModelFilterState): ModelFilterState {
    const allSystems = this.systemOptions().map((opt) => opt.value as SystemService);
    return { ...state, systems: allSystems };
  }

  private applySystemDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, systems: [] };
  }

  private applyMaterialSelectAll(state: ModelFilterState): ModelFilterState {
    const allMaterials = this.materialOptions().map((opt) => opt.value as MaterialType);
    return { ...state, materials: allMaterials };
  }

  private applyMaterialDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, materials: [] };
  }

  private applySizeSelectAll(state: ModelFilterState): ModelFilterState {
    const allSizes = this.sizeOptions().map((opt) => opt.value);
    return { ...state, sizes: allSizes };
  }

  private applySizeDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, sizes: [] };
  }

  private applyConnectionTypeSelectAll(state: ModelFilterState): ModelFilterState {
    const allConnectionTypes = this.connectionTypeOptions().map((opt) => opt.value as ConnectionType);
    return { ...state, connectionTypes: allConnectionTypes };
  }

  private applyConnectionTypeDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, connectionTypes: [] };
  }

  private applyPhaseSelectAll(state: ModelFilterState): ModelFilterState {
    const allPhases = this.phaseOptions().map((opt) => opt.value);
    return { ...state, phases: allPhases };
  }

  private applyPhaseDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, phases: [] };
  }

  private applySpoolSelectAll(state: ModelFilterState): ModelFilterState {
    const allSpools = this.spoolOptions()
      .filter((opt) => opt.value !== '__unassigned__')
      .map((opt) => opt.value);
    return {
      ...state,
      spools: allSpools,
      includeUnassignedSpool: true,
    };
  }

  private applySpoolDeselectAll(state: ModelFilterState): ModelFilterState {
    return {
      ...state,
      spools: [],
      includeUnassignedSpool: false,
    };
  }

  onBatchFiltersCancelled(): void {
    // When cancelled, reset pendingFilterState to match the current applied state
    // This discards all pending changes and resets the UI
    this.pendingFilterState.set({ ...this.filterState() });
  }

  // Active filter chip removal (legacy - kept for compatibility)
  onChipRemoved(chip: ActiveFilterChip): void {
    switch (chip.category) {
      case 'discipline':
        this.onDisciplineChange(chip.value, false);
        break;
      case 'status':
        this.onStatusChange(chip.value as BOMItemStatus, false);
        break;
      case 'workPackage':
        this.onWorkPackageChange(chip.value, false);
        break;
      case 'assembly':
        this.onAssemblyChange(chip.value, false);
        break;
      case 'floor':
        this.onFloorChange(chip.value, false);
        break;
      case 'area':
        this.onAreaChange(chip.value, false);
        break;
      case 'zone':
        this.onZoneChange(chip.value, false);
        break;
      case 'system':
        this.onSystemChange(chip.value as SystemService, false);
        break;
      case 'systemName':
        this.onSystemNameChange(chip.value, false);
        break;
      case 'material':
        this.onMaterialChange(chip.value as MaterialType, false);
        break;
      case 'size':
        this.onSizeChange(chip.value, false);
        break;
      case 'connectionType':
        this.onConnectionTypeChange(chip.value as ConnectionType, false);
        break;
      case 'phase':
        this.onPhaseChange(chip.value, false);
        break;
      case 'spool':
        this.onSpoolChange(chip.value, false);
        break;
      case 'length':
        this.onClearLengthFilter();
        break;
    }
  }

  onClearAllFilters(): void {
    // Clear both pending and applied state
    this.pendingFilterState.set({ ...DEFAULT_FILTER_STATE });
    this.filterChanged.emit({ ...DEFAULT_FILTER_STATE });
  }

  // Helper methods
  formatStatus(status: BOMItemStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  getStatusColor(status: BOMItemStatus): string {
    const colors: Record<BOMItemStatus, string> = {
      pending: 'tertiary',
      validated: 'secondary',
      approved: 'primary',
      fabricated: 'success',
      shipped: 'info',
      installed: 'success',
    };
    return colors[status] || 'tertiary';
  }

  getWorkPackageLabel(wpId: string): string {
    if (wpId === '__unassigned__') return 'Unassigned';
    const wp = this.workPackages().find((wp) => wp.id === wpId || wp.name === wpId);
    return wp?.name || wpId;
  }

  getAssemblyLabel(assyId: string): string {
    if (assyId === '__unassigned__') return 'Unassigned';
    const assy = this.assemblies().find((assy) => assy.id === assyId || assy.name === assyId);
    return assy?.name || assyId;
  }
}
