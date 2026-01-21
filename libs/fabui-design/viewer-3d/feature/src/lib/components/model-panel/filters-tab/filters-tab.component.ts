import { Component, input, output, computed, signal, effect, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { 
  FilterPanelComponent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterChangeEvent,
  FilterSelectAllEvent,
  RangeFilterChangeEvent,
  ActiveFilterChip as FilterPanelActiveFilterChip,
  BatchFilterApplyEvent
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
  getDisciplineForCategory
} from './filter.models';
import { BOMItem, BOMCategory, BOMItemStatus } from '../../bom-panel/bom.models';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-filters-tab',
  standalone: true,
  imports: [
    CommonModule,
    FilterPanelComponent
  ],
  templateUrl: './filters-tab.component.html',
  styleUrls: ['./filters-tab.component.scss']
})
export class FiltersTabComponent {
  // Inputs
  readonly bomParts = input<any[]>([]); // BOM items or viewer objects
  readonly workPackages = input<IFabItem[]>([]);
  readonly assemblies = input<IFabItem[]>([]);
  readonly filterState = input<ModelFilterState>(DEFAULT_FILTER_STATE);
  
  // Outputs
  readonly filterChanged = output<ModelFilterState>();
  
  // Main search for filtering sections
  readonly mainSearchTerm = signal<string>('');
  
  // Computed: Selected work packages including unassigned
  readonly selectedWorkPackageValues = computed(() => {
    const state = this.filterState();
    const values = [...state.workPackages];
    if (state.includeUnassignedWorkPackage) {
      values.push('__unassigned__');
    }
    return values;
  });
  
  // Computed: Selected assemblies including unassigned
  readonly selectedAssemblyValues = computed(() => {
    const state = this.filterState();
    const values = [...state.assemblies];
    if (state.includeUnassignedAssembly) {
      values.push('__unassigned__');
    }
    return values;
  });
  
  // Helper: Extract category from part (supports multiple property names and familyName inference)
  private getCategoryFromPart(part: any): BOMCategory | null {
    // Try direct category properties first
    const category = part.category || part.Category || part.type || 
                     part.properties?.category || part.properties?.Category ||
                     part.properties?.Type || part.properties?.type;
    
    if (category && ALL_CATEGORIES.includes(category as BOMCategory)) {
      return category as BOMCategory;
    }
    
    // Try to infer from familyName
    const familyName = (part.familyName || part.family || part.properties?.FamilyName || '').toLowerCase();
    if (familyName) {
      // Simple inference based on common family name patterns
      if (familyName.includes('pipe') || familyName.includes('tube')) return 'Pipe';
      if (familyName.includes('fitting') || familyName.includes('elbow') || familyName.includes('tee')) return 'Fitting';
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

  // Computed: Extract unique values from BOM data
  readonly disciplineOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<Discipline, number>();
    
    // Count items per discipline
    parts.forEach((part: any) => {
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
    
    // Show all disciplines even if count is 0 (for now, so user can see the structure)
    return ALL_DISCIPLINES.map(d => ({
      value: d,
      label: d,
      count: counts.get(d) || 0
    }));
  });
  
  readonly categoryOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<BOMCategory, number>();
    
    parts.forEach((part: any) => {
      const category = this.getCategoryFromPart(part);
      if (category) {
        counts.set(category, (counts.get(category) || 0) + 1);
      }
    });
    
    // Show all categories even if count is 0 (for now)
    return ALL_CATEGORIES.map(c => ({
      value: c,
      label: c,
      count: counts.get(c) || 0
    }));
  });
  
  readonly statusOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<BOMItemStatus, number>();
    
    parts.forEach((part: any) => {
      const status = part.status || part.Status || part.properties?.status || part.properties?.Status;
      if (status && ALL_STATUSES.includes(status as BOMItemStatus)) {
        counts.set(status as BOMItemStatus, (counts.get(status as BOMItemStatus) || 0) + 1);
      }
    });
    
    // Default to 'pending' if no status found, or show all statuses
    // For now, show all statuses even if count is 0
    return ALL_STATUSES.map(s => ({
      value: s,
      label: this.formatStatus(s),
      count: counts.get(s) || 0
    }));
  });
  
  readonly workPackageOptions = computed<FilterOption[]>(() => {
    const wps = this.workPackages();
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    // Count items per work package
    parts.forEach((part: any) => {
      const wpName = part.workPackageName || part.workPackage || part.workPackageId;
      if (wpName) {
        counts.set(wpName, (counts.get(wpName) || 0) + 1);
      }
    });
    
    const unassignedCount = parts.filter((part: any) => {
      const wpName = part.workPackageName || part.workPackage || part.workPackageId;
      return !wpName;
    }).length;
    
    const options: FilterOption[] = wps.map(wp => ({
      value: wp.id,
      label: wp.name,
      count: counts.get(wp.id) || counts.get(wp.name) || 0
    })).filter(opt => opt.count > 0);
    
    if (unassignedCount > 0) {
      options.unshift({
        value: '__unassigned__',
        label: 'Unassigned',
        count: unassignedCount
      });
    }
    
    return options;
  });
  
  readonly assemblyOptions = computed<FilterOption[]>(() => {
    const assemblies = this.assemblies();
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    // Count items per assembly
    parts.forEach((part: any) => {
      const assemblyName = part.assemblyName || part.assembly || part.assemblyId;
      if (assemblyName) {
        counts.set(assemblyName, (counts.get(assemblyName) || 0) + 1);
      }
    });
    
    const unassignedCount = parts.filter((part: any) => {
      const assemblyName = part.assemblyName || part.assembly || part.assemblyId;
      return !assemblyName;
    }).length;
    
    const options: FilterOption[] = assemblies.map(assy => ({
      value: assy.id,
      label: assy.name,
      count: counts.get(assy.id) || counts.get(assy.name) || 0
    })).filter(opt => opt.count > 0);
    
    if (unassignedCount > 0) {
      options.unshift({
        value: '__unassigned__',
        label: 'Unassigned',
        count: unassignedCount
      });
    }
    
    return options;
  });
  
  readonly floorOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    parts.forEach((part: any) => {
      const floor = part.floor || part.Floor || part.properties?.floor || part.properties?.Floor ||
                    part.properties?.Level || part.properties?.level;
      if (floor) {
        counts.set(String(floor), (counts.get(String(floor)) || 0) + 1);
      }
    });
    
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });
  
  readonly areaOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    parts.forEach((part: any) => {
      const area = part.area || part.Area || part.properties?.area || part.properties?.Area;
      if (area) {
        counts.set(String(area), (counts.get(String(area)) || 0) + 1);
      }
    });
    
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });
  
  readonly zoneOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    parts.forEach((part: any) => {
      const zone = part.zone || part.Zone || part.properties?.zone || part.properties?.Zone;
      if (zone) {
        counts.set(String(zone), (counts.get(String(zone)) || 0) + 1);
      }
    });
    
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });
  
  // System/Service Options
  readonly systemOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<SystemService, number>();
    
    parts.forEach((part: any) => {
      const system = part.system || part.System || part.systemType || part.properties?.system || 
                     part.properties?.System || part.properties?.systemType;
      if (system && ALL_SYSTEM_SERVICES.includes(system as SystemService)) {
        counts.set(system as SystemService, (counts.get(system as SystemService) || 0) + 1);
      }
    });
    
    // Show all systems even if count is 0
    return ALL_SYSTEM_SERVICES.map(s => ({
      value: s,
      label: s,
      count: counts.get(s) || 0
    }));
  });
  
  // Material Options
  readonly materialOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<MaterialType, number>();
    
    parts.forEach((part: any) => {
      const material = part.material || part.Material || part.materialType || 
                       part.properties?.material || part.properties?.Material ||
                       part.properties?.materialType || part.properties?.['Dilo material'];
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
    
    // Show all materials even if count is 0
    return ALL_MATERIAL_TYPES.map(m => ({
      value: m,
      label: m,
      count: counts.get(m) || 0
    }));
  });
  
  // Size Options (extract unique sizes from data)
  readonly sizeOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    parts.forEach((part: any) => {
      const size = part.size || part.Size || part.nominalSize || part.nominalDiameter ||
                   part.properties?.size || part.properties?.Size || 
                   part.properties?.nominalSize || part.properties?.nominalDiameter;
      if (size) {
        const sizeStr = String(size);
        counts.set(sizeStr, (counts.get(sizeStr) || 0) + 1);
      }
    });
    
    return Array.from(counts.entries())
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
    const parts = this.bomParts();
    const counts = new Map<ConnectionType, number>();
    
    parts.forEach((part: any) => {
      const connType = part.connectionType || part.ConnectionType || part.connection ||
                       part.properties?.connectionType || part.properties?.ConnectionType ||
                       part.properties?.connection;
      if (connType && ALL_CONNECTION_TYPES.includes(connType as ConnectionType)) {
        counts.set(connType as ConnectionType, (counts.get(connType as ConnectionType) || 0) + 1);
      }
    });
    
    // Show all connection types even if count is 0
    return ALL_CONNECTION_TYPES.map(ct => ({
      value: ct,
      label: ct,
      count: counts.get(ct) || 0
    }));
  });
  
  // Phase Options
  readonly phaseOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    parts.forEach((part: any) => {
      const phase = part.phase || part.Phase || part.phaseCode ||
                    part.properties?.phase || part.properties?.Phase ||
                    part.properties?.phaseCode;
      if (phase) {
        counts.set(String(phase), (counts.get(String(phase)) || 0) + 1);
      }
    });
    
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });
  
  // Spool Options
  readonly spoolOptions = computed<FilterOption[]>(() => {
    const parts = this.bomParts();
    const counts = new Map<string, number>();
    
    parts.forEach((part: any) => {
      const spool = part.spool || part.Spool || part.spoolName || part.spoolNumber ||
                    part.properties?.spool || part.properties?.Spool ||
                    part.properties?.spoolName || part.properties?.spoolNumber;
      if (spool) {
        counts.set(String(spool), (counts.get(String(spool)) || 0) + 1);
      }
    });
    
    const unassignedCount = parts.filter((part: any) => {
      const spool = part.spool || part.Spool || part.spoolName || part.spoolNumber ||
                    part.properties?.spool || part.properties?.Spool ||
                    part.properties?.spoolName || part.properties?.spoolNumber;
      return !spool;
    }).length;
    
    const options: FilterOption[] = Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
    
    if (unassignedCount > 0) {
      options.unshift({
        value: '__unassigned__',
        label: 'Unassigned',
        count: unassignedCount
      });
    }
    
    return options;
  });
  
  // Computed: Selected spool values including unassigned
  readonly selectedSpoolValues = computed(() => {
    const state = this.filterState();
    const values = [...state.spools];
    if (state.includeUnassignedSpool) {
      values.push('__unassigned__');
    }
    return values;
  });
  
  // Computed: Length range from BOM data (for min/max bounds)
  readonly lengthRange = computed<{ min: number; max: number }>(() => {
    const parts = this.bomParts();
    let min = Infinity;
    let max = -Infinity;
    
    parts.forEach((part: any) => {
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
    const parts = this.bomParts();
    return parts.some((part: any) => {
      const length = part.length || part.Length || part.properties?.length || part.properties?.Length;
      return typeof length === 'number' && !isNaN(length);
    });
  });
  
  // Check if length filter is active
  readonly lengthFilterActive = computed<boolean>(() => {
    const state = this.filterState();
    return state.lengthMin !== null || state.lengthMax !== null;
  });
  
  // Computed: Active filter chips
  readonly activeChips = computed<ActiveFilterChip[]>(() => {
    const state = this.filterState();
    const chips: ActiveFilterChip[] = [];
    
    // Discipline chips
    state.disciplines.forEach(d => {
      chips.push({
        id: `discipline-${d}`,
        category: 'discipline',
        value: d,
        displayLabel: d,
        color: 'primary'
      });
    });
    
    // Status chips
    state.statuses.forEach(s => {
      chips.push({
        id: `status-${s}`,
        category: 'status',
        value: s,
        displayLabel: this.formatStatus(s),
        color: this.getStatusColor(s)
      });
    });
    
    // Work Package chips
    state.workPackages.forEach(wp => {
      const wpLabel = wp === '__unassigned__' ? 'Unassigned' : this.getWorkPackageLabel(wp);
      chips.push({
        id: `wp-${wp}`,
        category: 'workPackage',
        value: wp,
        displayLabel: wpLabel,
        color: 'secondary'
      });
    });
    
    if (state.includeUnassignedWorkPackage) {
      chips.push({
        id: 'wp-unassigned',
        category: 'workPackage',
        value: '__unassigned__',
        displayLabel: 'Unassigned',
        color: 'secondary'
      });
    }
    
    // Assembly chips
    state.assemblies.forEach(assy => {
      const assyLabel = assy === '__unassigned__' ? 'Unassigned' : this.getAssemblyLabel(assy);
      chips.push({
        id: `assy-${assy}`,
        category: 'assembly',
        value: assy,
        displayLabel: assyLabel,
        color: 'secondary'
      });
    });
    
    if (state.includeUnassignedAssembly) {
      chips.push({
        id: 'assy-unassigned',
        category: 'assembly',
        value: '__unassigned__',
        displayLabel: 'Unassigned',
        color: 'secondary'
      });
    }
    
    // Location chips
    state.floors.forEach(floor => {
      chips.push({
        id: `floor-${floor}`,
        category: 'floor',
        value: floor,
        displayLabel: `Floor: ${floor}`,
        color: 'tertiary'
      });
    });
    
    state.areas.forEach(area => {
      chips.push({
        id: `area-${area}`,
        category: 'area',
        value: area,
        displayLabel: `Area: ${area}`,
        color: 'tertiary'
      });
    });
    
    state.zones.forEach(zone => {
      chips.push({
        id: `zone-${zone}`,
        category: 'zone',
        value: zone,
        displayLabel: `Zone: ${zone}`,
        color: 'tertiary'
      });
    });
    
    // System/Service chips
    state.systems.forEach(system => {
      chips.push({
        id: `system-${system}`,
        category: 'system',
        value: system,
        displayLabel: system,
        color: 'primary'
      });
    });
    
    // Material chips
    state.materials.forEach(material => {
      chips.push({
        id: `material-${material}`,
        category: 'material',
        value: material,
        displayLabel: material,
        color: 'secondary'
      });
    });
    
    // Size chips
    state.sizes.forEach(size => {
      chips.push({
        id: `size-${size}`,
        category: 'size',
        value: size,
        displayLabel: `Size: ${size}`,
        color: 'tertiary'
      });
    });
    
    // Connection Type chips
    state.connectionTypes.forEach(connType => {
      chips.push({
        id: `connectionType-${connType}`,
        category: 'connectionType',
        value: connType,
        displayLabel: connType,
        color: 'primary'
      });
    });
    
    // Phase chips
    state.phases.forEach(phase => {
      chips.push({
        id: `phase-${phase}`,
        category: 'phase',
        value: phase,
        displayLabel: `Phase: ${phase}`,
        color: 'tertiary'
      });
    });
    
    // Spool chips
    state.spools.forEach(spool => {
      chips.push({
        id: `spool-${spool}`,
        category: 'spool',
        value: spool,
        displayLabel: `Spool: ${spool}`,
        color: 'secondary'
      });
    });
    
    if (state.includeUnassignedSpool) {
      chips.push({
        id: 'spool-__unassigned__',
        category: 'spool',
        value: '__unassigned__',
        displayLabel: 'Spool: Unassigned',
        color: 'secondary'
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
        color: 'tertiary'
      });
    }
    
    return chips;
  });
  
  // Computed: Filter panel configuration
  readonly filterPanelConfig = computed<FilterPanelConfig>(() => {
    const state = this.filterState();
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
        visible: true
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
        visible: true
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
        visible: true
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
        includeUnassigned: state.includeUnassignedWorkPackage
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
        includeUnassigned: state.includeUnassignedAssembly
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
        visible: true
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
        visible: true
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
        visible: true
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
        visible: true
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
        visible: true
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
        visible: true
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
        visible: true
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
        visible: true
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
        includeUnassigned: state.includeUnassignedSpool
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
        currentMin: state.lengthMin,
        currentMax: state.lengthMax,
        rangeMode: 'feet-inches', // Use feet-inches input mode
        rangeStep: 1,
        expanded: this.lengthFilterActive(),
        visible: true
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
      batchMode: true,
      applyButtonLabel: 'Apply Filters',
      cancelButtonLabel: 'Cancel',
      chipColors: {
        'status': 'primary',
        'discipline': 'secondary',
        'workPackage': 'tertiary',
        'assembly': 'tertiary',
        'floor': 'tertiary',
        'area': 'tertiary',
        'zone': 'tertiary',
        'system': 'primary',
        'material': 'secondary',
        'size': 'tertiary',
        'connectionType': 'primary',
        'phase': 'tertiary',
        'spool': 'secondary'
      },
      labelFormatters: {
        'status': (value: string) => this.formatStatus(value as BOMItemStatus)
      }
    };
  });
  
  private destroyRef = inject(DestroyRef);

  constructor() {
    // Cleanup on destroy - nothing to clean up now
    this.destroyRef.onDestroy(() => {});
  }
  
  // Discipline change handler (coupled with categories)
  onDisciplineChange(value: string, selected: boolean): void {
    const discipline = value as Discipline;
    const state = this.filterState();
    const linkedCategories = DISCIPLINE_CATEGORIES[discipline];
    
    let newState: ModelFilterState;
    
    if (selected) {
      // Add discipline and all linked categories
      const newDisciplines = [...state.disciplines, discipline];
      const newCategories = [...new Set([...state.categories, ...linkedCategories])];
      
      newState = {
        ...state,
        disciplines: newDisciplines,
        categories: newCategories
      };
    } else {
      // Remove discipline and its linked categories (unless manually selected)
      const newDisciplines = state.disciplines.filter(d => d !== discipline);
      // Only remove categories that belong to this discipline and aren't selected via other disciplines
      const categoriesToKeep = state.categories.filter(cat => {
        // Keep if it belongs to another selected discipline
        return newDisciplines.some(d => DISCIPLINE_CATEGORIES[d].includes(cat));
      });
      
      newState = {
        ...state,
        disciplines: newDisciplines,
        categories: categoriesToKeep
      };
    }
    
    this.filterChanged.emit(newState);
  }
  
  // Category change handler (can override discipline coupling)
  onCategoryChange(category: BOMCategory, selected: boolean): void {
    const state = this.filterState();
    let newState: ModelFilterState;
    
    if (selected) {
      const newCategories = [...new Set([...state.categories, category])];
      newState = {
        ...state,
        categories: newCategories
      };
    } else {
      const newCategories = state.categories.filter(c => c !== category);
      // Also remove discipline if all its categories are deselected
      const disciplinesToKeep = state.disciplines.filter(d => {
        const linkedCats = DISCIPLINE_CATEGORIES[d];
        return linkedCats.some(cat => newCategories.includes(cat));
      });
      
      newState = {
        ...state,
        categories: newCategories,
        disciplines: disciplinesToKeep
      };
    }
    this.filterChanged.emit(newState);
  }
  
  // Status change handler
  onStatusChange(status: BOMItemStatus, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, statuses: [...new Set([...state.statuses, status])] }
      : { ...state, statuses: state.statuses.filter(s => s !== status) };
    this.filterChanged.emit(newState);
  }
  
  // Work Package change handler
  onWorkPackageChange(wpId: string, selected: boolean): void {
    const state = this.filterState();
    let newState: ModelFilterState;
    
    if (wpId === '__unassigned__') {
      newState = { ...state, includeUnassignedWorkPackage: selected };
    } else {
      newState = selected
        ? { ...state, workPackages: [...new Set([...state.workPackages, wpId])] }
        : { ...state, workPackages: state.workPackages.filter(wp => wp !== wpId) };
    }
    this.filterChanged.emit(newState);
  }
  
  // Assembly change handler
  onAssemblyChange(assyId: string, selected: boolean): void {
    const state = this.filterState();
    let newState: ModelFilterState;
    
    if (assyId === '__unassigned__') {
      newState = { ...state, includeUnassignedAssembly: selected };
    } else {
      newState = selected
        ? { ...state, assemblies: [...new Set([...state.assemblies, assyId])] }
        : { ...state, assemblies: state.assemblies.filter(assy => assy !== assyId) };
    }
    this.filterChanged.emit(newState);
  }
  
  // Location change handlers
  onFloorChange(floor: string, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, floors: [...new Set([...state.floors, floor])] }
      : { ...state, floors: state.floors.filter(f => f !== floor) };
    this.filterChanged.emit(newState);
  }
  
  onAreaChange(area: string, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, areas: [...new Set([...state.areas, area])] }
      : { ...state, areas: state.areas.filter(a => a !== area) };
    this.filterChanged.emit(newState);
  }
  
  onZoneChange(zone: string, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, zones: [...new Set([...state.zones, zone])] }
      : { ...state, zones: state.zones.filter(z => z !== zone) };
    this.filterChanged.emit(newState);
  }
  
  // System/Service change handler
  onSystemChange(system: SystemService, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, systems: [...new Set([...state.systems, system])] }
      : { ...state, systems: state.systems.filter(s => s !== system) };
    this.filterChanged.emit(newState);
  }
  
  // Material change handler
  onMaterialChange(material: MaterialType, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, materials: [...new Set([...state.materials, material])] }
      : { ...state, materials: state.materials.filter(m => m !== material) };
    this.filterChanged.emit(newState);
  }
  
  // Size change handler
  onSizeChange(size: string, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, sizes: [...new Set([...state.sizes, size])] }
      : { ...state, sizes: state.sizes.filter(s => s !== size) };
    this.filterChanged.emit(newState);
  }
  
  // Connection Type change handler
  onConnectionTypeChange(connectionType: ConnectionType, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, connectionTypes: [...new Set([...state.connectionTypes, connectionType])] }
      : { ...state, connectionTypes: state.connectionTypes.filter(ct => ct !== connectionType) };
    this.filterChanged.emit(newState);
  }
  
  // Phase change handler
  onPhaseChange(phase: string, selected: boolean): void {
    const state = this.filterState();
    const newState = selected
      ? { ...state, phases: [...new Set([...state.phases, phase])] }
      : { ...state, phases: state.phases.filter(p => p !== phase) };
    this.filterChanged.emit(newState);
  }
  
  // Spool change handler
  onSpoolChange(spool: string, selected: boolean): void {
    const state = this.filterState();
    let newState: ModelFilterState;
    
    if (spool === '__unassigned__') {
      newState = {
        ...state,
        includeUnassignedSpool: selected
      };
    } else {
      const newSpools = selected
        ? [...new Set([...state.spools, spool])]
        : state.spools.filter(s => s !== spool);
      newState = {
        ...state,
        spools: newSpools
      };
    }
    
    this.filterChanged.emit(newState);
  }
  
  // Length change handlers
  onLengthMinChange(event: CustomEvent): void {
    const value = event.detail?.value ?? null;
    const state = this.filterState();
    const newState = {
      ...state,
      lengthMin: value
    };
    this.filterChanged.emit(newState);
  }
  
  onLengthMaxChange(event: CustomEvent): void {
    const value = event.detail?.value ?? null;
    const state = this.filterState();
    const newState = {
      ...state,
      lengthMax: value
    };
    this.filterChanged.emit(newState);
  }
  
  onClearLengthFilter(): void {
    const state = this.filterState();
    const newState = {
      ...state,
      lengthMin: null,
      lengthMax: null
    };
    this.filterChanged.emit(newState);
  }
  
  // Select All / Deselect All handlers
  onDisciplineSelectAll(): void {
    const state = this.filterState();
    const allLinkedCategories: BOMCategory[] = [];
    ALL_DISCIPLINES.forEach(d => {
      allLinkedCategories.push(...DISCIPLINE_CATEGORIES[d]);
    });
    
    this.filterChanged.emit({
      ...state,
      disciplines: [...ALL_DISCIPLINES],
      categories: [...new Set([...state.categories, ...allLinkedCategories])]
    });
  }
  
  onDisciplineDeselectAll(): void {
    const state = this.filterState();
    // Remove all discipline-linked categories
    const remainingCategories = state.categories.filter(cat => {
      return !ALL_DISCIPLINES.some(d => DISCIPLINE_CATEGORIES[d].includes(cat));
    });
    
    this.filterChanged.emit({
      ...state,
      disciplines: [],
      categories: remainingCategories
    });
  }
  
  onCategorySelectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      categories: [...ALL_CATEGORIES]
    });
  }
  
  onCategoryDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      categories: [],
      disciplines: [] // Also clear disciplines since they're coupled
    });
  }
  
  onStatusSelectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      statuses: [...ALL_STATUSES]
    });
  }
  
  onStatusDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      statuses: []
    });
  }
  
  onWorkPackageSelectAll(): void {
    const state = this.filterState();
    const allWpIds = this.workPackageOptions().map(opt => opt.value);
    
    this.filterChanged.emit({
      ...state,
      workPackages: allWpIds.filter(id => id !== '__unassigned__'),
      includeUnassignedWorkPackage: allWpIds.includes('__unassigned__')
    });
  }
  
  onWorkPackageDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      workPackages: [],
      includeUnassignedWorkPackage: false
    });
  }
  
  onAssemblySelectAll(): void {
    const state = this.filterState();
    const allAssyIds = this.assemblyOptions().map(opt => opt.value);
    
    this.filterChanged.emit({
      ...state,
      assemblies: allAssyIds.filter(id => id !== '__unassigned__'),
      includeUnassignedAssembly: allAssyIds.includes('__unassigned__')
    });
  }
  
  onAssemblyDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      assemblies: [],
      includeUnassignedAssembly: false
    });
  }
  
  // Location filter select all/deselect all handlers
  onFloorSelectAll(): void {
    const state = this.filterState();
    const allFloors = this.floorOptions().map(opt => opt.value);
    this.filterChanged.emit({
      ...state,
      floors: allFloors
    });
  }
  
  onFloorDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      floors: []
    });
  }
  
  onAreaSelectAll(): void {
    const state = this.filterState();
    const allAreas = this.areaOptions().map(opt => opt.value);
    this.filterChanged.emit({
      ...state,
      areas: allAreas
    });
  }
  
  onAreaDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      areas: []
    });
  }
  
  onZoneSelectAll(): void {
    const state = this.filterState();
    const allZones = this.zoneOptions().map(opt => opt.value);
    this.filterChanged.emit({
      ...state,
      zones: allZones
    });
  }
  
  onZoneDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      zones: []
    });
  }
  
  // System Select All / Deselect All
  onSystemSelectAll(): void {
    const state = this.filterState();
    const allSystems = this.systemOptions().map(opt => opt.value as SystemService);
    this.filterChanged.emit({
      ...state,
      systems: allSystems
    });
  }
  
  onSystemDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      systems: []
    });
  }
  
  // Material Select All / Deselect All
  onMaterialSelectAll(): void {
    const state = this.filterState();
    const allMaterials = this.materialOptions().map(opt => opt.value as MaterialType);
    this.filterChanged.emit({
      ...state,
      materials: allMaterials
    });
  }
  
  onMaterialDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      materials: []
    });
  }
  
  // Size Select All / Deselect All
  onSizeSelectAll(): void {
    const state = this.filterState();
    const allSizes = this.sizeOptions().map(opt => opt.value);
    this.filterChanged.emit({
      ...state,
      sizes: allSizes
    });
  }
  
  onSizeDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      sizes: []
    });
  }
  
  // Connection Type Select All / Deselect All
  onConnectionTypeSelectAll(): void {
    const state = this.filterState();
    const allConnectionTypes = this.connectionTypeOptions().map(opt => opt.value as ConnectionType);
    this.filterChanged.emit({
      ...state,
      connectionTypes: allConnectionTypes
    });
  }
  
  onConnectionTypeDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      connectionTypes: []
    });
  }
  
  // Phase Select All / Deselect All
  onPhaseSelectAll(): void {
    const state = this.filterState();
    const allPhases = this.phaseOptions().map(opt => opt.value);
    this.filterChanged.emit({
      ...state,
      phases: allPhases
    });
  }
  
  onPhaseDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      phases: []
    });
  }
  
  // Spool Select All / Deselect All
  onSpoolSelectAll(): void {
    const state = this.filterState();
    const allSpools = this.spoolOptions()
      .filter(opt => opt.value !== '__unassigned__')
      .map(opt => opt.value);
    this.filterChanged.emit({
      ...state,
      spools: allSpools,
      includeUnassignedSpool: true
    });
  }
  
  onSpoolDeselectAll(): void {
    const state = this.filterState();
    this.filterChanged.emit({
      ...state,
      spools: [],
      includeUnassignedSpool: false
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
    if (chip.sectionId === 'length') {
      // Handle length chip removal - clear the range filter
      this.onClearLengthFilter();
    } else {
      this.onFilterPanelChange({
        sectionId: chip.sectionId,
        value: chip.value,
        selected: false
      });
    }
  }
  
  onFilterPanelRangeChange(event: RangeFilterChangeEvent): void {
    if (event.sectionId === 'length') {
      const state = this.filterState();
      const newState = {
        ...state,
        lengthMin: event.minValue,
        lengthMax: event.maxValue
      };
      this.filterChanged.emit(newState);
    }
  }
  
  onFilterPanelClearAll(): void {
    this.onClearAllFilters();
  }
  
  // Batch mode handlers
  onBatchFiltersApplied(event: BatchFilterApplyEvent): void {
    // Start with current filter state
    let newState = { ...this.filterState() };
    
    // Process all filter changes first (accumulate them)
    event.filterChanges.forEach(change => {
      switch (change.sectionId) {
        case 'discipline':
          newState = this.applyDisciplineChange(newState, change.value, change.selected);
          break;
        case 'category':
          newState = this.applyCategoryChange(newState, change.value as BOMCategory, change.selected);
          break;
        case 'status':
          newState = this.applyStatusChange(newState, change.value as BOMItemStatus, change.selected);
          break;
        case 'workPackage':
          newState = this.applyWorkPackageChange(newState, change.value, change.selected);
          break;
        case 'assembly':
          newState = this.applyAssemblyChange(newState, change.value, change.selected);
          break;
        case 'floor':
          newState = this.applyFloorChange(newState, change.value, change.selected);
          break;
        case 'area':
          newState = this.applyAreaChange(newState, change.value, change.selected);
          break;
        case 'zone':
          newState = this.applyZoneChange(newState, change.value, change.selected);
          break;
        case 'system':
          newState = this.applySystemChange(newState, change.value as SystemService, change.selected);
          break;
        case 'material':
          newState = this.applyMaterialChange(newState, change.value as MaterialType, change.selected);
          break;
        case 'size':
          newState = this.applySizeChange(newState, change.value, change.selected);
          break;
        case 'connectionType':
          newState = this.applyConnectionTypeChange(newState, change.value as ConnectionType, change.selected);
          break;
        case 'phase':
          newState = this.applyPhaseChange(newState, change.value, change.selected);
          break;
        case 'spool':
          newState = this.applySpoolChange(newState, change.value, change.selected);
          break;
      }
    });
    
    // Process all select all changes
    event.selectAllChanges.forEach(change => {
      switch (change.sectionId) {
        case 'discipline':
          newState = change.selectAll ? this.applyDisciplineSelectAll(newState) : this.applyDisciplineDeselectAll(newState);
          break;
        case 'category':
          newState = change.selectAll ? this.applyCategorySelectAll(newState) : this.applyCategoryDeselectAll(newState);
          break;
        case 'status':
          newState = change.selectAll ? this.applyStatusSelectAll(newState) : this.applyStatusDeselectAll(newState);
          break;
        case 'workPackage':
          newState = change.selectAll ? this.applyWorkPackageSelectAll(newState) : this.applyWorkPackageDeselectAll(newState);
          break;
        case 'assembly':
          newState = change.selectAll ? this.applyAssemblySelectAll(newState) : this.applyAssemblyDeselectAll(newState);
          break;
        case 'floor':
          newState = change.selectAll ? this.applyFloorSelectAll(newState) : this.applyFloorDeselectAll(newState);
          break;
        case 'area':
          newState = change.selectAll ? this.applyAreaSelectAll(newState) : this.applyAreaDeselectAll(newState);
          break;
        case 'zone':
          newState = change.selectAll ? this.applyZoneSelectAll(newState) : this.applyZoneDeselectAll(newState);
          break;
        case 'system':
          newState = change.selectAll ? this.applySystemSelectAll(newState) : this.applySystemDeselectAll(newState);
          break;
        case 'material':
          newState = change.selectAll ? this.applyMaterialSelectAll(newState) : this.applyMaterialDeselectAll(newState);
          break;
        case 'size':
          newState = change.selectAll ? this.applySizeSelectAll(newState) : this.applySizeDeselectAll(newState);
          break;
        case 'connectionType':
          newState = change.selectAll ? this.applyConnectionTypeSelectAll(newState) : this.applyConnectionTypeDeselectAll(newState);
          break;
        case 'phase':
          newState = change.selectAll ? this.applyPhaseSelectAll(newState) : this.applyPhaseDeselectAll(newState);
          break;
        case 'spool':
          newState = change.selectAll ? this.applySpoolSelectAll(newState) : this.applySpoolDeselectAll(newState);
          break;
      }
    });
    
    // Process range changes
    if (event.rangeChanges) {
      event.rangeChanges.forEach(change => {
        if (change.sectionId === 'length') {
          newState = {
            ...newState,
            lengthMin: change.minValue,
            lengthMax: change.maxValue
          };
        }
      });
    }
    
    // Emit the final accumulated state once
    this.filterChanged.emit(newState);
  }
  
  // Helper methods that return new state instead of emitting
  private applyDisciplineChange(state: ModelFilterState, value: string, selected: boolean): ModelFilterState {
    const discipline = value as Discipline;
    const linkedCategories = DISCIPLINE_CATEGORIES[discipline];
    
    if (selected) {
      const newDisciplines = [...state.disciplines, discipline];
      const newCategories = [...new Set([...state.categories, ...linkedCategories])];
      return {
        ...state,
        disciplines: newDisciplines,
        categories: newCategories
      };
    } else {
      const newDisciplines = state.disciplines.filter(d => d !== discipline);
      const categoriesToKeep = state.categories.filter(cat => {
        return newDisciplines.some(d => DISCIPLINE_CATEGORIES[d].includes(cat));
      });
      return {
        ...state,
        disciplines: newDisciplines,
        categories: categoriesToKeep
      };
    }
  }
  
  private applyCategoryChange(state: ModelFilterState, category: BOMCategory, selected: boolean): ModelFilterState {
    if (selected) {
      const newCategories = [...new Set([...state.categories, category])];
      return { ...state, categories: newCategories };
    } else {
      const newCategories = state.categories.filter(c => c !== category);
      const disciplinesToKeep = state.disciplines.filter(d => {
        const linkedCats = DISCIPLINE_CATEGORIES[d];
        return linkedCats.some(cat => newCategories.includes(cat));
      });
      return {
        ...state,
        categories: newCategories,
        disciplines: disciplinesToKeep
      };
    }
  }
  
  private applyStatusChange(state: ModelFilterState, status: BOMItemStatus, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, statuses: [...new Set([...state.statuses, status])] };
    } else {
      return { ...state, statuses: state.statuses.filter(s => s !== status) };
    }
  }
  
  private applyWorkPackageChange(state: ModelFilterState, wpId: string, selected: boolean): ModelFilterState {
    if (wpId === '__unassigned__') {
      return { ...state, includeUnassignedWorkPackage: selected };
    } else {
      if (selected) {
        return { ...state, workPackages: [...new Set([...state.workPackages, wpId])] };
      } else {
        return { ...state, workPackages: state.workPackages.filter(wp => wp !== wpId) };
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
        return { ...state, assemblies: state.assemblies.filter(assy => assy !== assyId) };
      }
    }
  }
  
  private applyFloorChange(state: ModelFilterState, floor: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, floors: [...new Set([...state.floors, floor])] };
    } else {
      return { ...state, floors: state.floors.filter(f => f !== floor) };
    }
  }
  
  private applyAreaChange(state: ModelFilterState, area: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, areas: [...new Set([...state.areas, area])] };
    } else {
      return { ...state, areas: state.areas.filter(a => a !== area) };
    }
  }
  
  private applyZoneChange(state: ModelFilterState, zone: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, zones: [...new Set([...state.zones, zone])] };
    } else {
      return { ...state, zones: state.zones.filter(z => z !== zone) };
    }
  }
  
  private applySystemChange(state: ModelFilterState, system: SystemService, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, systems: [...new Set([...state.systems, system])] };
    } else {
      return { ...state, systems: state.systems.filter(s => s !== system) };
    }
  }
  
  private applyMaterialChange(state: ModelFilterState, material: MaterialType, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, materials: [...new Set([...state.materials, material])] };
    } else {
      return { ...state, materials: state.materials.filter(m => m !== material) };
    }
  }
  
  private applySizeChange(state: ModelFilterState, size: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, sizes: [...new Set([...state.sizes, size])] };
    } else {
      return { ...state, sizes: state.sizes.filter(s => s !== size) };
    }
  }
  
  private applyConnectionTypeChange(state: ModelFilterState, connectionType: ConnectionType, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, connectionTypes: [...new Set([...state.connectionTypes, connectionType])] };
    } else {
      return { ...state, connectionTypes: state.connectionTypes.filter(ct => ct !== connectionType) };
    }
  }
  
  private applyPhaseChange(state: ModelFilterState, phase: string, selected: boolean): ModelFilterState {
    if (selected) {
      return { ...state, phases: [...new Set([...state.phases, phase])] };
    } else {
      return { ...state, phases: state.phases.filter(p => p !== phase) };
    }
  }
  
  private applySpoolChange(state: ModelFilterState, spool: string, selected: boolean): ModelFilterState {
    if (spool === '__unassigned__') {
      return { ...state, includeUnassignedSpool: selected };
    } else {
      if (selected) {
        return { ...state, spools: [...new Set([...state.spools, spool])] };
      } else {
        return { ...state, spools: state.spools.filter(s => s !== spool) };
      }
    }
  }
  
  // Select All helpers
  private applyDisciplineSelectAll(state: ModelFilterState): ModelFilterState {
    const allLinkedCategories: BOMCategory[] = [];
    ALL_DISCIPLINES.forEach(d => {
      allLinkedCategories.push(...DISCIPLINE_CATEGORIES[d]);
    });
    return {
      ...state,
      disciplines: [...ALL_DISCIPLINES],
      categories: [...new Set([...state.categories, ...allLinkedCategories])]
    };
  }
  
  private applyDisciplineDeselectAll(state: ModelFilterState): ModelFilterState {
    const remainingCategories = state.categories.filter(cat => {
      return !ALL_DISCIPLINES.some(d => DISCIPLINE_CATEGORIES[d].includes(cat));
    });
    return {
      ...state,
      disciplines: [],
      categories: remainingCategories
    };
  }
  
  private applyCategorySelectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, categories: [...ALL_CATEGORIES] };
  }
  
  private applyCategoryDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, categories: [], disciplines: [] };
  }
  
  private applyStatusSelectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, statuses: [...ALL_STATUSES] };
  }
  
  private applyStatusDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, statuses: [] };
  }
  
  private applyWorkPackageSelectAll(state: ModelFilterState): ModelFilterState {
    const allWpIds = this.workPackageOptions().map(opt => opt.value);
    return {
      ...state,
      workPackages: allWpIds.filter(id => id !== '__unassigned__'),
      includeUnassignedWorkPackage: allWpIds.includes('__unassigned__')
    };
  }
  
  private applyWorkPackageDeselectAll(state: ModelFilterState): ModelFilterState {
    return {
      ...state,
      workPackages: [],
      includeUnassignedWorkPackage: false
    };
  }
  
  private applyAssemblySelectAll(state: ModelFilterState): ModelFilterState {
    const allAssyIds = this.assemblyOptions().map(opt => opt.value);
    return {
      ...state,
      assemblies: allAssyIds.filter(id => id !== '__unassigned__'),
      includeUnassignedAssembly: allAssyIds.includes('__unassigned__')
    };
  }
  
  private applyAssemblyDeselectAll(state: ModelFilterState): ModelFilterState {
    return {
      ...state,
      assemblies: [],
      includeUnassignedAssembly: false
    };
  }
  
  private applyFloorSelectAll(state: ModelFilterState): ModelFilterState {
    const allFloors = this.floorOptions().map(opt => opt.value);
    return { ...state, floors: allFloors };
  }
  
  private applyFloorDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, floors: [] };
  }
  
  private applyAreaSelectAll(state: ModelFilterState): ModelFilterState {
    const allAreas = this.areaOptions().map(opt => opt.value);
    return { ...state, areas: allAreas };
  }
  
  private applyAreaDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, areas: [] };
  }
  
  private applyZoneSelectAll(state: ModelFilterState): ModelFilterState {
    const allZones = this.zoneOptions().map(opt => opt.value);
    return { ...state, zones: allZones };
  }
  
  private applyZoneDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, zones: [] };
  }
  
  private applySystemSelectAll(state: ModelFilterState): ModelFilterState {
    const allSystems = this.systemOptions().map(opt => opt.value as SystemService);
    return { ...state, systems: allSystems };
  }
  
  private applySystemDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, systems: [] };
  }
  
  private applyMaterialSelectAll(state: ModelFilterState): ModelFilterState {
    const allMaterials = this.materialOptions().map(opt => opt.value as MaterialType);
    return { ...state, materials: allMaterials };
  }
  
  private applyMaterialDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, materials: [] };
  }
  
  private applySizeSelectAll(state: ModelFilterState): ModelFilterState {
    const allSizes = this.sizeOptions().map(opt => opt.value);
    return { ...state, sizes: allSizes };
  }
  
  private applySizeDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, sizes: [] };
  }
  
  private applyConnectionTypeSelectAll(state: ModelFilterState): ModelFilterState {
    const allConnectionTypes = this.connectionTypeOptions().map(opt => opt.value as ConnectionType);
    return { ...state, connectionTypes: allConnectionTypes };
  }
  
  private applyConnectionTypeDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, connectionTypes: [] };
  }
  
  private applyPhaseSelectAll(state: ModelFilterState): ModelFilterState {
    const allPhases = this.phaseOptions().map(opt => opt.value);
    return { ...state, phases: allPhases };
  }
  
  private applyPhaseDeselectAll(state: ModelFilterState): ModelFilterState {
    return { ...state, phases: [] };
  }
  
  private applySpoolSelectAll(state: ModelFilterState): ModelFilterState {
    const allSpools = this.spoolOptions()
      .filter(opt => opt.value !== '__unassigned__')
      .map(opt => opt.value);
    return {
      ...state,
      spools: allSpools,
      includeUnassignedSpool: true
    };
  }
  
  private applySpoolDeselectAll(state: ModelFilterState): ModelFilterState {
    return {
      ...state,
      spools: [],
      includeUnassignedSpool: false
    };
  }
  
  onBatchFiltersCancelled(): void {
    // When cancelled, reset to current filter state (no changes applied)
    // The component will handle clearing pending changes internally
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
    this.filterChanged.emit({ ...DEFAULT_FILTER_STATE });
  }
  
  // Helper methods
  formatStatus(status: BOMItemStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }
  
  getStatusColor(status: BOMItemStatus): string {
    const colors: Record<BOMItemStatus, string> = {
      'pending': 'tertiary',
      'validated': 'secondary',
      'approved': 'primary',
      'fabricated': 'success',
      'shipped': 'info',
      'installed': 'success'
    };
    return colors[status] || 'tertiary';
  }
  
  getWorkPackageLabel(wpId: string): string {
    if (wpId === '__unassigned__') return 'Unassigned';
    const wp = this.workPackages().find(wp => wp.id === wpId || wp.name === wpId);
    return wp?.name || wpId;
  }
  
  getAssemblyLabel(assyId: string): string {
    if (assyId === '__unassigned__') return 'Unassigned';
    const assy = this.assemblies().find(assy => assy.id === assyId || assy.name === assyId);
    return assy?.name || assyId;
  }
}
