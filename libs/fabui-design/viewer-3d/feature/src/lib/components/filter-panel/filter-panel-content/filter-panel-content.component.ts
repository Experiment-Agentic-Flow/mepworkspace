import { ChangeDetectionStrategy, Component, signal, output, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcCheckboxComponent,
  ModusWcButtonComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';

// Filter state interface matching projects filter
export interface ViewerFilterState {
  selectedStatus: string[];
  selectedPriority: string[];
  selectedProjectType: string[];
  selectedDueDate: string[];
  selectedGeneralContractor: string[];
  selectedProjectManager: string[];
  selectedShopForeman: string[];
  selectedSiteSuperintendent: string[];
}

@Component({
  selector: 'fabui-filter-panel-content',
  standalone: true,
  imports: [CommonModule, ModusWcCheckboxComponent, ModusWcButtonComponent, ModusWcInputLabelComponent],
  templateUrl: './filter-panel-content.component.html',
  styleUrls: ['./filter-panel-content.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterPanelContentComponent {
  // Inputs
  readonly projects = input<Project[]>([]);

  // Outputs
  readonly filterChange = output<ViewerFilterState>();
  readonly closeRequested = output<void>();

  // Filter state signals - using arrays for multi-select checkboxes
  selectedStatus = signal<string[]>([]);
  selectedPriority = signal<string[]>([]);
  selectedProjectType = signal<string[]>([]);
  selectedDueDate = signal<string[]>([]);
  selectedGeneralContractor = signal<string[]>([]);
  selectedProjectManager = signal<string[]>([]);
  selectedShopForeman = signal<string[]>([]);
  selectedSiteSuperintendent = signal<string[]>([]);

  // Filter options
  statusOptions = [
    { value: ProjectStatus.Planning, label: 'Planning' },
    { value: ProjectStatus.Active, label: 'Active' },
    { value: ProjectStatus.OnHold, label: 'On Hold' },
    { value: ProjectStatus.Completed, label: 'Completed' },
  ];

  priorityOptions = [
    { value: ProjectPriority.Low, label: 'Low' },
    { value: ProjectPriority.Medium, label: 'Medium' },
    { value: ProjectPriority.High, label: 'High' },
    { value: ProjectPriority.Critical, label: 'Critical' },
  ];

  dueDateOptions = [
    { value: 'overdue', label: 'Overdue' },
    { value: 'this-week', label: 'Due This Week' },
    { value: 'this-month', label: 'Due This Month' },
    { value: 'this-quarter', label: 'Due This Quarter' },
  ];

  projectTypeOptions = [
    { value: 'pipe', label: 'Pipe' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'fire-protection', label: 'Fire Protection' },
    { value: 'hvac', label: 'HVAC' },
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'electrical', label: 'Electrical' },
    { value: 'structural', label: 'Structural' },
    { value: 'sheet-metal', label: 'Sheet Metal' },
    { value: 'ductwork', label: 'Ductwork' },
    { value: 'sprinkler', label: 'Sprinkler' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'residential', label: 'Residential' },
    { value: 'infrastructure', label: 'Infrastructure' },
  ];

  // Dynamic options - populated from project data
  generalContractorOptions = computed<{ value: string; label: string }[]>(() => {
    const contractors = new Set<string>();
    this.projects().forEach((p) => {
      if (p.generalContractor) contractors.add(p.generalContractor);
    });
    return Array.from(contractors)
      .sort()
      .map((c) => ({ value: c, label: c }));
  });

  projectManagerOptions = computed<{ value: string; label: string }[]>(() => {
    const managers = new Set<string>();
    this.projects().forEach((p) => {
      if (p.projectManager) managers.add(p.projectManager);
    });
    return Array.from(managers)
      .sort()
      .map((m) => ({ value: m, label: m }));
  });

  shopForemanOptions = computed<{ value: string; label: string }[]>(() => {
    const foremen = new Set<string>();
    this.projects().forEach((p) => {
      if (p.foreman) foremen.add(p.foreman);
    });
    return Array.from(foremen)
      .sort()
      .map((f) => ({ value: f, label: f }));
  });

  siteSuperintendentOptions = computed<{ value: string; label: string }[]>(() => {
    const superintendents = new Set<string>();
    this.projects().forEach((p) => {
      if (p.superintendent) superintendents.add(p.superintendent);
    });
    return Array.from(superintendents)
      .sort()
      .map((s) => ({ value: s, label: s }));
  });

  // Checkbox change handlers
  onStatusChange(value: string, checked: boolean): void {
    const current = this.selectedStatus();
    if (checked) {
      this.selectedStatus.set([...current, value]);
    } else {
      this.selectedStatus.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onPriorityChange(value: string, checked: boolean): void {
    const current = this.selectedPriority();
    if (checked) {
      this.selectedPriority.set([...current, value]);
    } else {
      this.selectedPriority.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onProjectTypeChange(value: string, checked: boolean): void {
    const current = this.selectedProjectType();
    if (checked) {
      this.selectedProjectType.set([...current, value]);
    } else {
      this.selectedProjectType.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onDueDateChange(value: string, checked: boolean): void {
    const current = this.selectedDueDate();
    if (checked) {
      this.selectedDueDate.set([...current, value]);
    } else {
      this.selectedDueDate.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onGeneralContractorChange(value: string, checked: boolean): void {
    const current = this.selectedGeneralContractor();
    if (checked) {
      this.selectedGeneralContractor.set([...current, value]);
    } else {
      this.selectedGeneralContractor.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onProjectManagerChange(value: string, checked: boolean): void {
    const current = this.selectedProjectManager();
    if (checked) {
      this.selectedProjectManager.set([...current, value]);
    } else {
      this.selectedProjectManager.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onShopForemanChange(value: string, checked: boolean): void {
    const current = this.selectedShopForeman();
    if (checked) {
      this.selectedShopForeman.set([...current, value]);
    } else {
      this.selectedShopForeman.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  onSiteSuperintendentChange(value: string, checked: boolean): void {
    const current = this.selectedSiteSuperintendent();
    if (checked) {
      this.selectedSiteSuperintendent.set([...current, value]);
    } else {
      this.selectedSiteSuperintendent.set(current.filter((v) => v !== value));
    }
    this.emitFilterChange();
  }

  // Clear all filters
  clearAllFilters(): void {
    this.selectedStatus.set([]);
    this.selectedPriority.set([]);
    this.selectedProjectType.set([]);
    this.selectedDueDate.set([]);
    this.selectedGeneralContractor.set([]);
    this.selectedProjectManager.set([]);
    this.selectedShopForeman.set([]);
    this.selectedSiteSuperintendent.set([]);
    this.emitFilterChange();
  }

  // Emit filter state to parent
  private emitFilterChange(): void {
    const filterState: ViewerFilterState = {
      selectedStatus: this.selectedStatus(),
      selectedPriority: this.selectedPriority(),
      selectedProjectType: this.selectedProjectType(),
      selectedDueDate: this.selectedDueDate(),
      selectedGeneralContractor: this.selectedGeneralContractor(),
      selectedProjectManager: this.selectedProjectManager(),
      selectedShopForeman: this.selectedShopForeman(),
      selectedSiteSuperintendent: this.selectedSiteSuperintendent(),
    };
    this.filterChange.emit(filterState);
  }

  // Helper to check if a value is selected
  isSelected(array: string[], value: string): boolean {
    return array.includes(value);
  }
}
