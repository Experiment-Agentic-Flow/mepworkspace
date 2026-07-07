import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcCheckboxComponent,
  ModusWcProgressComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  formatDateCompact as formatDateCompactHelper,
  isPastDue as isPastDueHelper,
  FeatureVisibilityService,
  DropdownDismissDirective,
} from '@hcworkspace/fabui-design/shared/util';
import { findRuntimeModelKeyForWorkPackageId } from '@hcworkspace/fabui-design/shared/data-access';
import {
  WorkPackage,
  WorkPackageStatus,
  STATUS_CONFIG,
  Material,
  Project,
  ShopStructureService,
  canOpenWorkPackageFocusView,
  getEstimatedHoursForArea,
  getWorkPackageAssemblyProgressSummary,
  WorkPackageBoardHighlightService,
  WorkPackagesService,
  getDisplayMaterialsForWorkArea,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackageDepartmentStatusComponent } from '../shared/work-package-department-status.component';
import { WorkPackageMaterialOverflowComponent } from '../shared/work-package-material-overflow.component';

@Component({
  selector: 'fabui-work-package-card',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcCheckboxComponent,
    ModusWcProgressComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    WorkPackageDepartmentStatusComponent,
    WorkPackageMaterialOverflowComponent,
    DropdownDismissDirective,
  ],
  templateUrl: './work-package-card.component.html',
  styleUrls: ['./work-package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageCardComponent {
  private shopStructure = inject(ShopStructureService);
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly featureVisibility = inject(FeatureVisibilityService);
  private readonly boardHighlight = inject(WorkPackageBoardHighlightService);
  private readonly cdr = inject(ChangeDetectorRef);

  workPackage = input.required<WorkPackage>();
  project = input<Project | undefined>(undefined);
  isSelected = input(false);
  showCheckbox = input(true); // Set to false in Prioritize view
  /** Lighter, denser layout for prioritization board (matches workshop overview cards). */
  compact = input(false);
  /** Show estimated hours chip (prioritization board only). */
  showEstimatedHours = input(false);
  /** Work area column context for per-area hour estimates. */
  boardWorkAreaSlug = input<string | undefined>(undefined);

  // Multi-workshop support: indicates which instance this is (e.g., 1 of 2)
  instanceIndex = input(0); // 0-based index of this instance
  totalInstances = input(1); // Total number of instances across workshops
  /** @deprecated Prefer boardHighlight service; kept for tests and non-board hosts. */
  isSiblingHighlightedInput = input(false, { alias: 'isSiblingHighlighted' });

  readonly showSiblingHighlight = computed(
    () => this.isSiblingHighlightedInput() || this.boardHighlight.isHighlighted(this.liveWorkPackage())
  );

  readonly showFocusedHighlight = computed(
    () => this.boardHighlight.isFocused(this.liveWorkPackage())
  );

  readonly isBoardHighlightTrigger = computed(() => this.compact() && !this.showCheckbox());

  /** Split siblings sharing the same splitFromId (live from service). */
  readonly splitSiblings = computed(() => {
    const wp = this.workPackage();
    if (!wp.isSplit || !wp.splitFromId) {
      return [] as WorkPackage[];
    }
    return this.workPackagesService
      .workPackages()
      .filter((p) => p.isSplit && p.splitFromId === wp.splitFromId)
      .sort((a, b) => a.id.localeCompare(b.id));
  });

  readonly splitSiblingCount = computed(() => this.splitSiblings().length);

  readonly splitSiblingIndex = computed(() => {
    const wp = this.workPackage();
    const idx = this.splitSiblings().findIndex((p) => p.id === wp.id);
    return idx >= 0 ? idx : 0;
  });

  readonly splitPortionLabel = computed(
    () => `${this.splitSiblingIndex() + 1}/${this.splitSiblingCount()}`
  );

  readonly isSplitWP = computed(() => !!this.workPackage().isSplit);

  readonly showSplitPortionBadge = computed(() => this.isSplitWP() && this.splitSiblingCount() > 1);

  /** Prefer the service copy so board cards reflect modal/inline hour edits immediately. */
  readonly liveWorkPackage = computed(() => {
    const id = this.workPackage().id;
    return this.workPackagesService.workPackages().find((p) => p.id === id) ?? this.workPackage();
  });

  selectChange = output<void>();
  statusChange = output<WorkPackageStatus>();
  cardClick = output<{ shiftKey: boolean; ctrlKey: boolean }>();
  focusActivate = output<void>();
  highlightSiblings = output<string>(); // Emits work package ID to highlight siblings
  editPortionsRequested = output<string>();
  estimatedHoursChange = output<number>();

  showStatusDropdown = signal(false);
  editingHours = signal(false);
  draftHours = signal(0);

  constructor() {
    effect(() => {
      this.boardHighlight.highlightedWpId();
      this.boardHighlight.focusedWpId();
      this.cdr.markForCheck();
    });
    effect(() => {
      this.workPackagesService.workPackages();
      this.cdr.markForCheck();
    });
    effect(() => {
      const hours = getEstimatedHoursForArea(this.liveWorkPackage(), this.boardWorkAreaSlug());
      if (!this.editingHours()) {
        this.draftHours.set(hours);
      }
    });
  }

  get statusConfig() {
    const wp = this.workPackage();
    return STATUS_CONFIG[wp?.status] || STATUS_CONFIG['Draft'];
  }

  get percentage(): number {
    return this.assemblyProgress.percent;
  }

  get assemblyProgress() {
    return getWorkPackageAssemblyProgressSummary(this.workPackage());
  }

  /** Hide placeholder 0/1 asm bar; show real assembly progress only. */
  get hasMeaningfulAssemblyProgress(): boolean {
    const wp = this.workPackage();
    if (wp.seedAssemblyProgress) {
      return true;
    }
    if (wp.assemblyCount > 0) {
      return true;
    }
    return wp.totalItems > 1;
  }

  private materialsForDisplay(): { display: Material[]; overflow: number; overflowMaterials: Material[] } {
    const wp = this.workPackage();
    const workAreaSlug = this.boardWorkAreaSlug() ?? wp?.workAreaSlugs?.[0];
    return getDisplayMaterialsForWorkArea(wp?.materials ?? [], workAreaSlug, 2);
  }

  get displayMaterials(): Material[] {
    return this.materialsForDisplay().display;
  }

  get materialsOverflow(): number {
    return this.materialsForDisplay().overflow;
  }

  get overflowMaterials(): Material[] {
    return this.materialsForDisplay().overflowMaterials;
  }

  /** Get work area names for display on the card */
  get workAreaNames(): string[] {
    const wp = this.workPackage();
    return (wp?.workAreaSlugs ?? []).map(
      (slug) => this.shopStructure.getWorkAreaName(slug)
    );
  }

  get displayWorkshopTags(): string[] {
    return this.workAreaNames.slice(0, 2);
  }

  get workshopTagsOverflow(): number {
    return Math.max(0, this.workAreaNames.length - 2);
  }

  /** Get general tags (non work-area categorization) */
  get generalTags(): string[] {
    const wp = this.workPackage();
    return wp?.tags ?? [];
  }

  get displayTags(): string[] {
    return this.generalTags.slice(0, 2);
  }

  get tagsOverflow(): number {
    return Math.max(0, this.generalTags.length - 2);
  }

  get currentEstimatedHours(): number {
    return getEstimatedHoursForArea(this.liveWorkPackage(), this.boardWorkAreaSlug());
  }

  /** Check if this card has multiple instances (appears in multiple workshop columns) */
  get isMultiWorkshop(): boolean {
    return this.totalInstances() > 1;
  }

  /** Get the badge text (e.g., "1/2") */
  get multiWorkshopBadge(): string {
    return `${this.instanceIndex() + 1}/${this.totalInstances()}`;
  }

  onMultiWorkshopBadgeClick(event: Event): void {
    event.stopPropagation();
    const wpId = this.liveWorkPackage().id;
    this.boardHighlight.toggle(wpId, wpId);
  }

  onSplitBadgeClick(event: Event): void {
    event.stopPropagation();
    const wp = this.liveWorkPackage();
    const groupId = wp.splitFromId;
    if (groupId) {
      this.boardHighlight.toggle(groupId, wp.id);
    }
  }

  onEditPortionsClick(event: Event): void {
    event.stopPropagation();
    this.editPortionsRequested.emit(this.workPackage().id);
  }

  onCheckboxClick(event: Event): void {
    event.stopPropagation();
    this.selectChange.emit();
  }

  onStatusClick(event: Event): void {
    event.stopPropagation();
    this.showStatusDropdown.update((v) => !v);
  }

  onStatusSelect(status: WorkPackageStatus, event: Event): void {
    event.stopPropagation();
    this.showStatusDropdown.set(false);
    if (this.workPackage().status !== status) {
      this.statusChange.emit(status);
    }
  }

  onHoursFocus(): void {
    this.editingHours.set(true);
    this.draftHours.set(this.currentEstimatedHours);
  }

  onHoursInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.draftHours.set(this.normalizeHours(value));
  }

  onHoursKeydown(event: KeyboardEvent): void {
    event.stopPropagation();
    if (event.key === 'Enter') {
      event.preventDefault();
      (event.target as HTMLInputElement).blur();
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.draftHours.set(this.currentEstimatedHours);
      this.editingHours.set(false);
      (event.target as HTMLInputElement).blur();
    }
  }

  onHoursBlur(): void {
    this.commitEstimatedHours();
    this.editingHours.set(false);
  }

  onHoursStep(event: Event, delta: number): void {
    event.stopPropagation();
    event.preventDefault();
    const base = this.editingHours() ? this.draftHours() : this.currentEstimatedHours;
    const next = Math.max(0, base + delta);
    if (next === base) {
      return;
    }
    this.draftHours.set(next);
    this.estimatedHoursChange.emit(next);
  }

  private normalizeHours(raw: unknown): number {
    if (typeof raw === 'number') {
      return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
    }
    const parsed = Number.parseInt(String(raw ?? ''), 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  private commitEstimatedHours(): void {
    const hours = this.draftHours();
    if (hours !== this.currentEstimatedHours) {
      this.estimatedHoursChange.emit(hours);
    }
  }

  onCardClick(event?: MouseEvent): void {
    if (this.editingHours()) {
      return;
    }
    // On the prio board (compact, no checkbox) card clicks highlight the WP and its siblings.
    if (this.compact() && !this.showCheckbox()) {
      const wp = this.liveWorkPackage();
      const groupId = wp.splitFromId ?? wp.id;
      event?.stopPropagation();
      this.boardHighlight.toggle(groupId, wp.id);
      return;
    }
    // Focus opens from WP id link only in compact (board) mode.
    this.cardClick.emit({
      shiftKey: event?.shiftKey ?? false,
      ctrlKey: (event?.ctrlKey || event?.metaKey) ?? false,
    });
  }

  canOpenFocus(): boolean {
    if (!this.compact() || !this.featureVisibility.isVisible('focus')()) {
      return false;
    }
    const wp = this.workPackage();
    return canOpenWorkPackageFocusView(wp, findRuntimeModelKeyForWorkPackageId(wp.id));
  }

  onFocusClick(event: Event): void {
    event.stopPropagation();
    if (!this.canOpenFocus()) {
      return;
    }
    this.focusActivate.emit();
  }

  formatDate = formatDateCompactHelper;

  isPastDue = isPastDueHelper;

  statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value: value as WorkPackageStatus,
    label: config.label,
    icon: config.icon,
    bgColor: config.bgColor,
    textColor: config.textColor,
  }));
}
