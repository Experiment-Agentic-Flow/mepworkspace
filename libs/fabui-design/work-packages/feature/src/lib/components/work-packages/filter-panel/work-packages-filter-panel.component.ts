import { ChangeDetectionStrategy, Component, inject, input, output, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ModusWcButton,
  ModusWcCheckbox,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  WorkPackageFilter,
  WorkPackageStatus,
  Material,
  STATUS_CONFIG,
  AVAILABLE_TAGS,
  ShopStructureService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project, Workshop, WorkArea } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-packages-filter-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModusWcButton,
    ModusWcCheckbox,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './work-packages-filter-panel.component.html',
  styleUrls: ['./work-packages-filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesFilterPanelComponent {
  private shopStructure = inject(ShopStructureService);

  filter = input<WorkPackageFilter>({});
  projects = input<Project[]>([]);
  workshops = input<Workshop[]>([]);

  filterChange = output<WorkPackageFilter>();
  close = output<void>();

  // Expanded sections
  expandedSections = signal<Set<string>>(new Set(['status', 'project', 'workshop', 'work-area', 'material', 'tags']));

  // Filter options
  statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value: value as WorkPackageStatus,
    label: config.label,
    icon: config.icon,
  }));

  materialOptions: Material[] = ['Carbon', 'Stainless', 'Copper', 'Malleable', 'Aluminum', 'PVC', 'Alloy'];
  tagOptions = AVAILABLE_TAGS;
  get workAreaOptions(): WorkArea[] {
    return this.shopStructure.allWorkAreas();
  }

  // Local state for checkboxes
  selectedStatuses = signal<Set<WorkPackageStatus>>(new Set());
  selectedProjects = signal<Set<string>>(new Set());
  selectedWorkshops = signal<Set<string>>(new Set());
  selectedWorkAreas = signal<Set<string>>(new Set());
  selectedMaterials = signal<Set<Material>>(new Set());
  selectedTags = signal<Set<string>>(new Set());

  constructor() {
    effect(() => {
      const f = this.filter();
      this.selectedStatuses.set(new Set(f.statuses || []));
      this.selectedProjects.set(new Set(f.projectIds || []));
      this.selectedWorkshops.set(new Set(f.workshopSlugs || []));
      this.selectedWorkAreas.set(new Set(f.workAreaSlugs || []));
      this.selectedMaterials.set(new Set(f.materials || []));
      this.selectedTags.set(new Set(f.tags || []));
    });
  }

  toggleSection(section: string): void {
    this.expandedSections.update((sections) => {
      const newSections = new Set(sections);
      if (newSections.has(section)) {
        newSections.delete(section);
      } else {
        newSections.add(section);
      }
      return newSections;
    });
  }

  isSectionExpanded(section: string): boolean {
    return this.expandedSections().has(section);
  }

  toggleStatus(status: WorkPackageStatus): void {
    this.selectedStatuses.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(status)) {
        newSet.delete(status);
      } else {
        newSet.add(status);
      }
      return newSet;
    });
    this.emitFilter();
  }

  toggleProject(projectId: string): void {
    this.selectedProjects.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(projectId)) {
        newSet.delete(projectId);
      } else {
        newSet.add(projectId);
      }
      return newSet;
    });
    this.emitFilter();
  }

  toggleWorkshop(slug: string): void {
    this.selectedWorkshops.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
    this.emitFilter();
  }

  toggleWorkArea(slug: string): void {
    this.selectedWorkAreas.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
    this.emitFilter();
  }

  toggleMaterial(material: Material): void {
    this.selectedMaterials.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(material)) {
        newSet.delete(material);
      } else {
        newSet.add(material);
      }
      return newSet;
    });
    this.emitFilter();
  }

  toggleTag(tag: string): void {
    this.selectedTags.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(tag)) {
        newSet.delete(tag);
      } else {
        newSet.add(tag);
      }
      return newSet;
    });
    this.emitFilter();
  }

  clearAll(): void {
    this.selectedStatuses.set(new Set());
    this.selectedProjects.set(new Set());
    this.selectedWorkshops.set(new Set());
    this.selectedWorkAreas.set(new Set());
    this.selectedMaterials.set(new Set());
    this.selectedTags.set(new Set());
    this.emitFilter();
  }

  private emitFilter(): void {
    const filter: WorkPackageFilter = {
      ...this.filter(),
      statuses: Array.from(this.selectedStatuses()),
      projectIds: Array.from(this.selectedProjects()),
      workshopSlugs: Array.from(this.selectedWorkshops()),
      workAreaSlugs: Array.from(this.selectedWorkAreas()),
      materials: Array.from(this.selectedMaterials()),
      tags: Array.from(this.selectedTags()),
    };

    // Remove empty arrays
    if (filter.statuses?.length === 0) delete filter.statuses;
    if (filter.projectIds?.length === 0) delete filter.projectIds;
    if (filter.workshopSlugs?.length === 0) delete filter.workshopSlugs;
    if (filter.workAreaSlugs?.length === 0) delete filter.workAreaSlugs;
    if (filter.materials?.length === 0) delete filter.materials;
    if (filter.tags?.length === 0) delete filter.tags;

    this.filterChange.emit(filter);
  }

  get hasActiveFilters(): boolean {
    return (
      this.selectedStatuses().size > 0 ||
      this.selectedProjects().size > 0 ||
      this.selectedWorkshops().size > 0 ||
      this.selectedWorkAreas().size > 0 ||
      this.selectedMaterials().size > 0 ||
      this.selectedTags().size > 0
    );
  }

  onClose(): void {
    this.close.emit();
  }
}
