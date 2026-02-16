import { Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcTextareaComponent,
  ModusWcIconComponent,
  ModusWcCheckboxComponent,
  ModusWcCollapseComponent,
  ModusWcBadgeComponent,
  ModusWcAlertComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

/** Emitted on create — contains all data. */
export interface WorkPackageFormData {
  name: string;
  startDate: string;
  endDate: string;
  color: string;
  description: string;
  assemblyIds: string[];
  looseElementIds: string[];
}

/** Emitted when saving a single section in edit mode. */
export interface WorkPackageDetailsData {
  name: string;
  startDate: string;
  endDate: string;
  color: string;
  description: string;
}
export interface WorkPackageAssemblyData {
  assemblyIds: string[];
}
export interface WorkPackageLooseData {
  looseElementIds: string[];
}

@Component({
  selector: 'fabui-work-package-form',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcTextareaComponent,
    ModusWcIconComponent,
    ModusWcCheckboxComponent,
    ModusWcCollapseComponent,
    ModusWcBadgeComponent,
    ModusWcAlertComponent,
    ModusWcInputLabelComponent,
  ],
  template: `
    <div class="wp-form">
      <!-- ============================================ -->
      <!-- SELECTION HINT (create mode only)            -->
      <!-- ============================================ -->
      @if (isCreateMode()) {
        <div class="inline-alert">
          <modus-wc-alert
            variant="info"
            alert-title="Select parts in the 3D viewer to add to this work package. Parts belonging to an assembly will auto-select it."
            icon="cursor">
          </modus-wc-alert>
        </div>
      }

      <!-- ============================================ -->
      <!-- ASSEMBLIES SECTION                           -->
      <!-- ============================================ -->
      <modus-wc-collapse
        collapse-id="wp-assemblies"
        [bordered]="true"
        [expanded]="assemblySectionExpanded()">
        <div slot="header" class="section-header">
          <modus-wc-icon name="bolt" decorative size="sm" class="section-header-icon"></modus-wc-icon>
          <modus-wc-input-label label-text="Assemblies" size="md"></modus-wc-input-label>
          @if (selectedAssemblyCount() > 0) {
            <modus-wc-badge color="primary" size="sm">{{ selectedAssemblyCount() }}</modus-wc-badge>
          }
        </div>
        <div slot="content">
          <div class="checklist-content">
            @if (allAssemblies().length > 5) {
              <div class="checklist-search">
                <modus-wc-text-input [value]="assemblySearch()" placeholder="Search assemblies..."
                  size="md" include-search include-clear (inputChange)="onAssemblySearchChange($event)">
                </modus-wc-text-input>
              </div>
            }
            @if (filteredAssemblies().length === 0) {
              <div class="checklist-empty">
                <modus-wc-icon name="bolt" decorative size="sm"></modus-wc-icon>
                <span>No assemblies available</span>
              </div>
            } @else {
              <div class="checklist-items">
                @for (item of filteredAssemblies(); track item.assembly.id) {
                  <div class="checklist-row" (click)="onAssemblyToggle(item.assembly)">
                    <modus-wc-checkbox [value]="item.checked"></modus-wc-checkbox>
                    <div class="item-color" [style.background-color]="item.assembly.assemblyColor || '#6a6e79'"></div>
                    <div class="item-info">
                      <span class="item-name">{{ item.assembly.name }}</span>
                      <span class="item-meta">{{ item.assembly.itemIds?.length || 0 }} parts</span>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </modus-wc-collapse>

      <!-- ============================================ -->
      <!-- LOOSE ELEMENTS SECTION                       -->
      <!-- ============================================ -->
      <modus-wc-collapse
        collapse-id="wp-loose-elements"
        [bordered]="true"
        [expanded]="looseSectionExpanded()">
        <div slot="header" class="section-header">
          <modus-wc-icon name="hand" decorative size="sm" class="selection-icon"></modus-wc-icon>
          <modus-wc-input-label label-text="Loose Elements" size="md"></modus-wc-input-label>
          @if (looseElementCount() > 0) {
            <modus-wc-badge color="primary" size="sm">{{ looseElementCount() }}</modus-wc-badge>
          }
        </div>
        <div slot="content">
          <div class="selection-content">
            @if (looseElementCount() === 0) {
              <div class="empty-selection">
                <modus-wc-icon name="cursor" decorative size="lg"></modus-wc-icon>
                <p>No loose elements selected</p>
                <span class="hint">Click unspooled elements in the 3D viewer to add them.</span>
              </div>
            } @else {
              <div class="element-list">
                <div class="list-header">
                  <span class="list-title">Selected Elements</span>
                  <modus-wc-button variant="borderless" color="secondary" size="xs"
                    (buttonClick)="onClearLooseSelection()">Clear All</modus-wc-button>
                </div>
                <div class="element-items">
                  @for (elementId of selectedElementIds(); track elementId) {
                    <div class="element-item">
                      <div class="element-info">
                        <span class="element-id">{{ elementId }}</span>
                      </div>
                      <modus-wc-button variant="borderless" color="secondary" size="xs"
                        (buttonClick)="onRemoveLooseElement(elementId)">
                        <modus-wc-icon name="close" decorative size="xs"></modus-wc-icon>
                      </modus-wc-button>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </modus-wc-collapse>

      <!-- ============================================ -->
      <!-- DETAILS SECTION (name, dates, color, desc)   -->
      <!-- ============================================ -->
      <modus-wc-collapse
        collapse-id="wp-details"
        [bordered]="true"
        [expanded]="detailsSectionExpanded()">
        <div slot="header" class="section-header">
          <modus-wc-icon name="document" decorative size="sm" class="section-header-icon"></modus-wc-icon>
          <modus-wc-input-label label-text="Details" size="md"></modus-wc-input-label>
          @if (name().trim()) {
            <span class="section-summary">{{ name() }}</span>
          }
        </div>
        <div slot="content">
          <div class="details-content">
            <div class="form-field">
              <modus-wc-text-input label="Name" [value]="name()" placeholder="WP-001"
                size="md" required (inputChange)="onNameChange($event)">
              </modus-wc-text-input>
            </div>
            <div class="form-row">
              <div class="form-field">
                <modus-wc-text-input label="Start Date" type="date" [value]="startDate()"
                  size="md" (inputChange)="onDateInputChange($event, 'start')">
                </modus-wc-text-input>
              </div>
              <div class="form-field">
                <modus-wc-text-input label="End Date" type="date" [value]="endDate()"
                  size="md" (inputChange)="onDateInputChange($event, 'end')">
                </modus-wc-text-input>
              </div>
            </div>
            <div class="form-field">
              <modus-wc-input-label label-text="Color" size="md"></modus-wc-input-label>
              <div class="color-picker-row">
                <div class="color-swatch" [style.background-color]="color()"></div>
                <span class="color-value">{{ color() }}</span>
              </div>
            </div>
            <div class="form-field">
              <modus-wc-textarea label="Description (optional)" [value]="description()"
                placeholder="Describe this work package..." [rows]="3"
                (valueChange)="onDescriptionChange($event)">
              </modus-wc-textarea>
            </div>
          </div>
        </div>
      </modus-wc-collapse>

      <!-- Bottom actions -->
      <div class="form-actions">
        @if (isCreateMode()) {
          <modus-wc-button variant="outlined" color="secondary" size="md"
            (buttonClick)="onCancel()">Cancel</modus-wc-button>
          <modus-wc-button variant="filled" color="primary" size="md"
            [disabled]="!isCreateValid()"
            (buttonClick)="onCreate()">Create</modus-wc-button>
        } @else {
          <modus-wc-button variant="filled" color="primary" size="md"
            [disabled]="!isCreateValid()"
            (buttonClick)="onSaveAll()">Save</modus-wc-button>
          <modus-wc-button variant="outlined" color="secondary" size="md"
            (buttonClick)="onCancel()">Done</modus-wc-button>
        }
      </div>
    </div>
  `,
  styleUrl: './work-package-form.component.scss',
})
export class WorkPackageFormComponent implements OnInit {
  // Inputs
  readonly nextColor = input<string>('#aa1818');
  readonly loading = input<boolean>(false);
  readonly editingWorkPackage = input<IFabItem | null>(null);
  readonly existingCount = input<number>(0);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly allWorkPackages = input<IFabItem[]>([]);
  readonly selectedElementIds = input<string[]>([]);
  readonly loosePartToWpMap = input<Record<string, string>>({});

  // Outputs — create mode
  readonly formCreated = output<WorkPackageFormData>();
  // Outputs — edit mode (per-section)
  readonly detailsSubmitted = output<WorkPackageDetailsData>();
  readonly assembliesSubmitted = output<WorkPackageAssemblyData>();
  readonly looseElementsSubmitted = output<WorkPackageLooseData>();
  readonly cancelRequested = output<void>();
  readonly clearSelectionRequested = output<void>();
  readonly removeElementRequested = output<string>();

  // Convenience
  readonly isCreateMode = computed(() => !this.editingWorkPackage());

  // Form field state
  readonly name = signal('');
  readonly startDate = signal('');
  readonly endDate = signal('');
  readonly color = signal('#aa1818');
  readonly description = signal('');

  // Assembly checklist state
  readonly selectedAssemblyIds = signal<Set<string>>(new Set());
  readonly assemblySearch = signal('');

  // Section expand state
  readonly detailsSectionExpanded = signal(false);
  readonly assemblySectionExpanded = signal(false);
  readonly looseSectionExpanded = signal(false);

  // Computed
  readonly selectedAssemblyCount = computed(() => this.selectedAssemblyIds().size);
  readonly looseElementCount = computed(() => this.selectedElementIds().length);

  readonly isDetailsValid = computed(() =>
    this.name().trim().length > 0 &&
    this.startDate().length > 0 &&
    this.endDate().length > 0 &&
    this.startDate() <= this.endDate()
  );

  /** For create mode — require at least a name (dates optional at creation). */
  readonly isCreateValid = computed(() => this.name().trim().length > 0);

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
        return item.assembly.name.toLowerCase().includes(search) ||
               item.assembly.id.toLowerCase().includes(search);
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
        this.name.set(wp.name);
        this.startDate.set(this.dateToString(wp.startDate));
        this.endDate.set(this.dateToString(wp.deliveryDate));
        this.color.set(wp.workPackageColor || this.nextColor());
        this.description.set(wp.description || '');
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

    // Auto-detect assemblies from viewer selection (create mode)
    effect(() => {
      if (!this.isCreateMode()) return;
      const selectedIds = this.selectedElementIds();
      const map = this.elementToAssemblyMap();
      const current = new Set(this.selectedAssemblyIds());
      let changed = false;
      for (const eid of selectedIds) {
        const assemblyId = map[eid];
        if (assemblyId && !current.has(assemblyId)) {
          current.add(assemblyId);
          changed = true;
        }
      }
      if (changed) {
        this.selectedAssemblyIds.set(current);
      }
    });

    // Set accordion expand states
    effect(() => {
      const wp = this.editingWorkPackage();
      if (wp) {
        // Edit mode: all sections expanded and editable
        this.detailsSectionExpanded.set(true);
        this.assemblySectionExpanded.set(true);
        this.looseSectionExpanded.set(true);
      } else {
        // Create mode: details open, assemblies & loose collapsed
        this.assemblySectionExpanded.set(false);
        this.looseSectionExpanded.set(false);
        this.detailsSectionExpanded.set(true);
      }
    });
  }

  ngOnInit(): void {
    if (!this.editingWorkPackage()) {
      const num = this.existingCount() + 1;
      this.name.set(`WP-${String(num).padStart(3, '0')}`);
    }
  }

  // ============================================
  // FORM FIELD HANDLERS
  // ============================================

  onNameChange(event: any): void {
    const value = typeof event === 'string' ? event : event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.name.set(value);
  }

  /** Handle date change from modus-wc-text-input type="date". */
  onDateInputChange(event: any, which: 'start' | 'end'): void {
    const value = typeof event === 'string'
      ? event
      : event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    if (which === 'start') {
      this.startDate.set(value);
    } else {
      this.endDate.set(value);
    }
  }

  onDescriptionChange(event: any): void {
    const value = typeof event === 'string' ? event : event.detail ?? event.target?.value ?? '';
    this.description.set(value);
  }

  onAssemblySearchChange(event: any): void {
    const value = typeof event === 'string' ? event : event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.assemblySearch.set(value);
  }

  onAssemblyToggle(assembly: IFabItem): void {
    const current = new Set(this.selectedAssemblyIds());
    if (current.has(assembly.id)) { current.delete(assembly.id); } else { current.add(assembly.id); }
    this.selectedAssemblyIds.set(current);
  }

  // ============================================
  // LOOSE ELEMENT HANDLERS
  // ============================================

  onClearLooseSelection(): void { this.clearSelectionRequested.emit(); }
  onRemoveLooseElement(elementId: string): void { this.removeElementRequested.emit(elementId); }

  // ============================================
  // SAVE / CREATE ACTIONS
  // ============================================

  onCreate(): void {
    if (!this.isCreateValid()) return;
    this.formCreated.emit({
      name: this.name().trim(),
      startDate: this.startDate(),
      endDate: this.endDate(),
      color: this.color(),
      description: this.description().trim(),
      assemblyIds: [...this.selectedAssemblyIds()],
      looseElementIds: [...this.selectedElementIds()],
    });
  }

  /** Save all sections at once (edit mode). */
  onSaveAll(): void {
    if (!this.isCreateValid()) return;
    // Save details
    this.detailsSubmitted.emit({
      name: this.name().trim(),
      startDate: this.startDate(),
      endDate: this.endDate(),
      color: this.color(),
      description: this.description().trim(),
    });
    // Save assemblies
    this.assembliesSubmitted.emit({ assemblyIds: [...this.selectedAssemblyIds()] });
    // Save loose elements
    this.looseElementsSubmitted.emit({ looseElementIds: [...this.selectedElementIds()] });
  }

  onCancel(): void { this.cancelRequested.emit(); }

  // ============================================
  // HELPERS
  // ============================================

  private dateToString(date: Date | undefined | null): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  }
}
