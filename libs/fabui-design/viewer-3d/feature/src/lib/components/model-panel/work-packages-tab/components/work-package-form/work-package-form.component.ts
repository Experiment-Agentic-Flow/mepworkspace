import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
  OnInit,
  effect,
  untracked,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcAutocompleteComponent,
  ModusWcTextareaComponent,
  ModusWcIconComponent,
  ModusWcCheckboxComponent,
  ModusWcCollapseComponent,
  ModusWcBadgeComponent,
  ModusWcAlertComponent,
  ModusWcChipComponent,
  ModusWcInputLabelComponent,
  ModusWcSelectComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { WorkPackageStatus, AVAILABLE_TAGS, Workshop, WorkArea, DEFAULT_WORK_AREAS } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  EditableWorkPackage,
  WorkPackageFormData,
  WorkPackageDetailsData,
  WorkPackageAssemblyData,
  WorkPackageLooseData,
} from './work-package-form.models';
import {
  dateToInputString,
  getMostRecentWorkPackagePrefix,
  getNextWorkPackageNumberForPrefix,
  parseWorkPackageName,
} from './work-package-form.utils';

@Component({
  selector: 'fabui-work-package-form',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcAutocompleteComponent,
    ModusWcTextareaComponent,
    ModusWcIconComponent,
    ModusWcCheckboxComponent,
    ModusWcCollapseComponent,
    ModusWcBadgeComponent,
    ModusWcAlertComponent,
    ModusWcChipComponent,
    ModusWcInputLabelComponent,
    ModusWcSelectComponent,
  ],
  templateUrl: './work-package-form.component.html',
  styleUrl: './work-package-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageFormComponent implements OnInit {
  // Inputs
  readonly nextColor = input<string>('#aa1818');
  readonly loading = input<boolean>(false);
  readonly editingWorkPackage = input<EditableWorkPackage | null>(null);
  readonly existingCount = input<number>(0);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly allWorkPackages = input<IFabItem[]>([]);
  readonly selectedElementIds = input<string[]>([]);
  readonly loosePartToWpMap = input<Record<string, string>>({});
  readonly workshops = input<Workshop[]>([]);

  // Outputs — create mode
  readonly formCreated = output<WorkPackageFormData>();
  // Outputs — edit mode (per-section)
  readonly detailsSubmitted = output<WorkPackageDetailsData>();
  readonly assembliesSubmitted = output<WorkPackageAssemblyData>();
  readonly looseElementsSubmitted = output<WorkPackageLooseData>();
  readonly cancelRequested = output<void>();
  readonly clearSelectionRequested = output<void>();
  readonly removeElementRequested = output<string>();
  readonly selectionSyncRequested = output<string[]>();

  // Convenience
  readonly isCreateMode = computed(() => !this.editingWorkPackage());

  // Form field state — Prefix + Number pattern
  readonly prefix = signal('');
  /** The number suffix as a string, preserving leading zeros (e.g. "001") */
  readonly numberSuffix = signal('001');
  private userSetNumber = false;

  /** Assembled name from prefix + number suffix */
  readonly name = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberSuffix().trim();
    if (!p) return '';
    return `${p}-${n}`;
  });

  /** Numeric value parsed from the suffix string */
  readonly numberValue = computed(() => {
    const parsed = parseInt(this.numberSuffix(), 10);
    return isNaN(parsed) ? 0 : parsed;
  });

  /** Extract unique prefixes from existing work package names */
  readonly existingPrefixes = computed(() => {
    const wps = this.allWorkPackages();
    const prefixes = new Set<string>();
    for (const wp of wps) {
      if (!wp.name) continue;
      const dashIdx = wp.name.lastIndexOf('-');
      if (dashIdx > 0) {
        prefixes.add(wp.name.substring(0, dashIdx));
      }
    }
    return [...prefixes].sort();
  });

  /** Autocomplete items for the prefix field */
  readonly prefixAutocompleteItems = computed(() => {
    const current = this.prefix().trim().toLowerCase();
    return this.existingPrefixes().map((p) => ({
      label: p,
      value: p,
      visibleInMenu: !current || (p.toLowerCase().includes(current) && p.toLowerCase() !== current),
    }));
  });

  readonly startDate = signal('');
  readonly endDate = signal('');
  readonly color = signal('#aa1818');
  readonly description = signal('');
  readonly status = signal<WorkPackageStatus>('Draft');

  // Additional dates
  readonly vdcDueDate = signal('');
  readonly fabricationStartDate = signal('');

  // Tags state
  readonly tags = signal<string[]>([]);
  readonly tagInput = signal('');
  readonly showTagDropdown = signal(false);

  readonly statusOptions = [
    { label: 'Draft', value: 'Draft' },
    { label: 'Ready', value: 'Ready' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'At Risk', value: 'At Risk' },
    { label: 'Complete', value: 'Complete' },
    { label: 'Hold', value: 'Hold' },
  ];

  // Workshop
  readonly workshopSlug = signal('');
  readonly workshopOptions = computed(() => [
    { label: 'None', value: '' },
    ...this.workshops().map((w) => ({ label: w.name, value: w.slug })),
  ]);

  // Work Area
  readonly workAreaSlug = signal('');
  readonly workAreaOptions = computed(() => [
    { label: 'None', value: '' },
    ...DEFAULT_WORK_AREAS.map((wa: WorkArea) => ({ label: wa.name, value: wa.slug })),
  ]);

  readonly availableTags = AVAILABLE_TAGS;

  readonly filteredTagSuggestions = computed(() => {
    const input = this.tagInput().toLowerCase().trim();
    if (!input) return [];
    return this.availableTags
      .filter((tag) => tag.toLowerCase().includes(input) && !this.tags().includes(tag))
      .slice(0, 10);
  });

  readonly tagExistsInAvailable = computed(() => {
    const query = this.tagInput().trim().toLowerCase();
    if (!query) return false;
    return this.availableTags.some((tag) => tag.toLowerCase() === query);
  });

  readonly tagAlreadyAdded = computed(() => {
    const query = this.tagInput().trim().toLowerCase();
    if (!query) return false;
    return this.tags().some((tag) => tag.toLowerCase() === query);
  });

  // Assembly checklist state
  readonly selectedAssemblyIds = signal<Set<string>>(new Set());
  readonly assemblySearch = signal('');

  // Section expand state
  readonly detailsSectionExpanded = signal(false);
  readonly assemblySectionExpanded = signal(false);
  readonly looseSectionExpanded = signal(false);
  readonly datesSectionExpanded = signal(false);
  readonly tagsSectionExpanded = signal(false);

  // Computed
  readonly selectedAssemblyCount = computed(() => this.selectedAssemblyIds().size);
  readonly looseElementCount = computed(() => this.selectedElementIds().length);

  readonly isDetailsValid = computed(() => {
    const hasName = this.name().trim().length > 0;
    const start = this.startDate();
    const end = this.endDate();
    const datesValid = start && end ? start <= end : true;
    return hasName && datesValid;
  });

  /** Require prefix and number for creation. Due date is optional at creation time. */
  readonly isCreateValid = computed(() => this.prefix().trim().length > 0 && this.numberSuffix().trim().length > 0);

  /** Filtered assembly checklist (only unassigned or belonging to this WP). */
  readonly filteredAssemblies = computed(() => {
    const search = this.assemblySearch().toLowerCase().trim();
    const selected = this.selectedAssemblyIds();
    const editingWpId = this.editingWorkPackage()?.id || null;

    return this.allAssemblies()
      .filter((a) => !a.workPackageId || a.workPackageId === editingWpId)
      .map((assembly) => ({ assembly, checked: selected.has(assembly.id) }))
      .filter((item) => {
        if (!search) return true;
        return item.assembly.name.toLowerCase().includes(search) || item.assembly.id.toLowerCase().includes(search);
      });
  });

  /** Build a map of elementId → assemblyId for auto-detection. */
  private readonly elementToAssemblyMap = computed(() => {
    const map: Record<string, string> = {};
    const editingWpId = this.editingWorkPackage()?.id || null;
    for (const assembly of this.allAssemblies()) {
      // Only consider assemblies that are unassigned or belong to this WP
      if (assembly.workPackageId && assembly.workPackageId !== editingWpId) continue;
      if (assembly.itemIds) {
        for (const eid of assembly.itemIds) {
          map[eid] = assembly.id;
        }
      }
    }
    return map;
  });

  constructor() {
    // Populate form fields when editing
    effect(() => {
      const wp = this.editingWorkPackage();
      if (wp) {
        const parsedName = parseWorkPackageName(wp.name);
        this.prefix.set(parsedName.prefix);
        if (parsedName.suffix.length > 0) {
          this.numberSuffix.set(parsedName.suffix);
        }
        this.userSetNumber = true;
        this.startDate.set(dateToInputString(wp.startDate));
        this.endDate.set(dateToInputString(wp.deliveryDate));
        this.color.set(wp.workPackageColor || this.nextColor());
        this.description.set(wp.description || '');
        this.status.set(wp.status || 'Draft');
        this.vdcDueDate.set(dateToInputString(wp.vdcDueDate));
        this.fabricationStartDate.set(dateToInputString(wp.fabricationStartDate));
        this.tags.set(wp.tags ? [...wp.tags] : []);
      }
    });

    // Auto-suggest number when prefix changes (create mode only)
    effect(() => {
      const p = this.prefix();
      const wps = this.allWorkPackages();
      if (!this.userSetNumber && !this.editingWorkPackage() && p.trim()) {
        const { next, padding } = getNextWorkPackageNumberForPrefix(p.trim(), wps);
        this.numberSuffix.set(String(next).padStart(padding, '0'));
      }
    });

    // Set color from nextColor when creating
    effect(() => {
      if (!this.editingWorkPackage()) {
        this.color.set(this.nextColor());
      }
    });

    // Pre-populate assembly checklist
    effect(() => {
      const wp = this.editingWorkPackage();
      const assemblies = this.allAssemblies();
      if (wp) {
        const ids = new Set(assemblies.filter((a) => a.workPackageId === wp.id).map((a) => a.id));
        this.selectedAssemblyIds.set(ids);
      } else {
        this.selectedAssemblyIds.set(new Set());
      }
    });

    // Sync assemblies checklist from viewer selection.
    // Adds assemblies whose elements are selected, removes those whose
    // elements are no longer in the selection (in create mode).
    // In edit mode, we only ADD newly selected assemblies to the existing ones
    // to prevent overwriting the existing WP data when selection clears.
    effect(() => {
      const selectedIds = this.selectedElementIds();
      const map = this.elementToAssemblyMap();

      const detected = new Set<string>();
      for (const eid of selectedIds) {
        const assemblyId = map[eid];
        if (assemblyId) {
          detected.add(assemblyId);
        }
      }

      const current = untracked(() => this.selectedAssemblyIds());

      if (this.isCreateMode()) {
        const same = detected.size === current.size && [...detected].every((id) => current.has(id));

        if (!same) {
          this.selectedAssemblyIds.set(detected);
        }
      } else {
        // Edit mode: merge detected into current to prevent accidental unassigning
        // if the user clicks in the viewer without holding Cmd/Ctrl.
        let changed = false;
        const newSet = new Set(current);

        // If the viewer selection is empty, we don't do anything (preserve existing).
        // If the viewer has selections, we add any NEW ones to our tracked set.
        if (detected.size > 0) {
          for (const id of detected) {
            if (!newSet.has(id)) {
              newSet.add(id);
              changed = true;
            }
          }
        }

        if (changed) {
          this.selectedAssemblyIds.set(newSet);
          // If we merged selections, the viewer's visual selection is now out of sync
          // (it only shows the newly clicked item). We must force the viewer to select
          // everything in our merged set.
          // Use untracked to avoid triggering recursive effects.
          untracked(() => {
            // Need a tiny timeout to avoid calling viewer APIs while handling viewer events
            setTimeout(() => this.syncSelectionToFacade(), 10);
          });
        } else if (detected.size > 0 && detected.size < current.size) {
          // The user clicked an already-selected item without Cmd/Ctrl,
          // which cleared the rest of the selection in the viewer.
          // We need to restore the full selection in the viewer.
          untracked(() => {
            setTimeout(() => this.syncSelectionToFacade(), 10);
          });
        }
      }
    });

    // Pre-populate workshop if only one is available
    effect(() => {
      const ws = this.workshops();
      if (ws.length === 1 && !this.workshopSlug()) {
        this.workshopSlug.set(ws[0].slug);
      }
    });

    // Set accordion expand states
    effect(() => {
      const wp = this.editingWorkPackage();
      if (wp) {
        this.detailsSectionExpanded.set(true);
        this.assemblySectionExpanded.set(true);
        this.looseSectionExpanded.set(true);
        this.datesSectionExpanded.set(true);
        this.tagsSectionExpanded.set(true);
      } else {
        this.assemblySectionExpanded.set(false);
        this.looseSectionExpanded.set(false);
        this.detailsSectionExpanded.set(true);
        this.datesSectionExpanded.set(false);
        this.tagsSectionExpanded.set(false);
      }
    });
  }

  ngOnInit(): void {
    if (!this.editingWorkPackage()) {
      // Default prefix for work packages
      const lastPrefix = getMostRecentWorkPackagePrefix(this.allWorkPackages());
      this.prefix.set(lastPrefix || 'WP');
      // Auto-increment will set the number via the effect
    }
  }

  // ============================================
  // FORM FIELD HANDLERS
  // ============================================

  onPrefixInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.prefix.set(value);
    this.userSetNumber = false;
  }

  onPrefixItemSelect(event: CustomEvent<{ value?: string; label?: string }>): void {
    const item = event.detail;
    const value = item?.value ?? item?.label ?? '';
    this.prefix.set(value);
    this.userSetNumber = false;
  }

  onNumberChange(event: CustomEvent<string> | Event): void {
    const raw = extractModusValue(event);
    this.numberSuffix.set(raw);
    this.userSetNumber = true;
  }

  /** Handle date change from modus-wc-text-input type="date". */
  onDateInputChange(event: CustomEvent<string> | Event, which: 'start' | 'end'): void {
    const value = extractModusValue(event);
    if (which === 'start') {
      this.startDate.set(value);
    } else {
      this.endDate.set(value);
    }
  }

  onDescriptionChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.description.set(value);
  }

  onStatusChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) as WorkPackageStatus;
    if (value) {
      this.status.set(value);
    }
  }

  onWorkshopChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.workshopSlug.set(value);
  }

  onWorkAreaChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.workAreaSlug.set(value);
  }

  onVdcDueDateChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.vdcDueDate.set(value);
  }

  onFabricationStartDateChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.fabricationStartDate.set(value);
  }

  // ============================================
  // TAG HANDLERS
  // ============================================

  onTagInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.tagInput.set(value);
    this.showTagDropdown.set(value.trim().length > 0);
  }

  onTagInputFocus(): void {
    if (this.tagInput().trim().length > 0) {
      this.showTagDropdown.set(true);
    }
  }

  onTagInputEnter(event: KeyboardEvent): void {
    event.preventDefault();
    this.addTag();
  }

  onTagInputBlur(): void {
    setTimeout(() => this.showTagDropdown.set(false), 200);
  }

  addTag(): void {
    const value = this.tagInput().trim();
    if (value && !this.tags().includes(value)) {
      this.tags.set([...this.tags(), value]);
      this.tagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  removeTag(tag: string): void {
    this.tags.set(this.tags().filter((t) => t !== tag));
  }

  selectTagSuggestion(tag: string): void {
    if (!this.tags().includes(tag)) {
      this.tags.set([...this.tags(), tag]);
      this.tagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  onAssemblySearchChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.assemblySearch.set(value);
  }

  onAssemblyToggle(assembly: IFabItem): void {
    const current = new Set(this.selectedAssemblyIds());
    if (current.has(assembly.id)) {
      current.delete(assembly.id);
    } else {
      current.add(assembly.id);
    }
    this.selectedAssemblyIds.set(current);
  }

  /**
   * Collects all element IDs from the currently selected assemblies
   * and emits them so the parent can push the full selection to the viewer.
   */
  private syncSelectionToFacade(): void {
    const selectedIds = this.selectedAssemblyIds();
    const elementIds: string[] = [];
    for (const assembly of this.allAssemblies()) {
      if (selectedIds.has(assembly.id) && assembly.itemIds) {
        elementIds.push(...assembly.itemIds);
      }
    }
    this.selectionSyncRequested.emit(elementIds);
  }

  // ============================================
  // LOOSE ELEMENT HANDLERS
  // ============================================

  onClearLooseSelection(): void {
    this.clearSelectionRequested.emit();
  }
  onRemoveLooseElement(elementId: string): void {
    this.removeElementRequested.emit(elementId);
  }

  // ============================================
  // SAVE / CREATE ACTIONS
  // ============================================

  onCreate(): void {
    if (!this.isCreateValid()) return;
    const slug = this.workshopSlug();
    this.formCreated.emit({
      name: this.name().trim(),
      status: this.status(),
      startDate: this.startDate(),
      endDate: this.endDate() || undefined,
      vdcDueDate: this.vdcDueDate(),
      fabricationStartDate: this.fabricationStartDate(),
      color: this.color(),
      description: this.description().trim(),
      tags: [...this.tags()],
      workshopSlug: slug || undefined,
      assemblyIds: [...this.selectedAssemblyIds()],
      looseElementIds: [...this.selectedElementIds()],
    });

    // Auto-bump number for next WP (Create & Continue), preserving padding
    const currentSuffix = this.numberSuffix();
    const currentNum = this.numberValue();
    const padLen = currentSuffix.length;
    this.numberSuffix.set(String(currentNum + 1).padStart(padLen, '0'));
    this.userSetNumber = true;
  }

  /** Save all sections at once (edit mode). */
  onSaveAll(): void {
    if (!this.isCreateValid()) return;
    this.detailsSubmitted.emit({
      name: this.name().trim(),
      status: this.status(),
      startDate: this.startDate(),
      endDate: this.endDate(),
      vdcDueDate: this.vdcDueDate(),
      fabricationStartDate: this.fabricationStartDate(),
      color: this.color(),
      description: this.description().trim(),
      tags: [...this.tags()],
    });
    // Save assemblies
    this.assembliesSubmitted.emit({ assemblyIds: [...this.selectedAssemblyIds()] });
    // Save loose elements
    this.looseElementsSubmitted.emit({ looseElementIds: [...this.selectedElementIds()] });
  }

  onCancel(): void {
    this.cancelRequested.emit();
  }

  /** Reset form fields for the next WP while preserving prefix + bumped number. */
  resetForNextCreate(nextColor: string): void {
    this.startDate.set('');
    this.endDate.set('');
    this.color.set(nextColor);
    this.description.set('');
    this.status.set('Draft');
    this.vdcDueDate.set('');
    this.fabricationStartDate.set('');
    this.tags.set([]);
    this.tagInput.set('');
    this.selectedAssemblyIds.set(new Set());
    this.assemblySearch.set('');
    this.detailsSectionExpanded.set(true);
    this.assemblySectionExpanded.set(false);
    this.looseSectionExpanded.set(false);
    this.datesSectionExpanded.set(false);
    this.tagsSectionExpanded.set(false);
  }
}
