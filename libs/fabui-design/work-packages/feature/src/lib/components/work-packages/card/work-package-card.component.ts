import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcCheckboxComponent,
  ModusWcProgressComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
  ModusWcNumberInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  formatDateCompact as formatDateCompactHelper,
  isPastDue as isPastDueHelper,
  FeatureVisibilityService,
  extractModusValue,
} from '@hcworkspace/fabui-design/shared/util';
import { findRuntimeModelKeyForWorkPackageId } from '@hcworkspace/fabui-design/shared/data-access';
import {
  WorkPackage,
  WorkPackageStatus,
  STATUS_CONFIG,
  MATERIAL_COLORS,
  Material,
  Project,
  ShopStructureService,
  canOpenWorkPackageFocusView,
  getEstimatedHoursForArea,
  formatEstimatedHoursLabel,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackageDepartmentStatusComponent } from '../shared/work-package-department-status.component';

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
    ModusWcNumberInputComponent,
    WorkPackageDepartmentStatusComponent,
  ],
  templateUrl: './work-package-card.component.html',
  styleUrls: ['./work-package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageCardComponent {
  private shopStructure = inject(ShopStructureService);
  private readonly featureVisibility = inject(FeatureVisibilityService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly hoursEditorRoot = viewChild<ElementRef<HTMLElement>>('hoursEditorRoot');
  private readonly hoursNumberInput = viewChild<ElementRef<HTMLElement>>('hoursNumberInput');
  private documentClickListener: ((event: MouseEvent) => void) | null = null;
  private documentClickListenerTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearDocumentClickListenerTimer();
      this.detachDocumentClickListener();
    });
  }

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
  isSiblingHighlighted = input(false); // True when a sibling card is being highlighted

  // Split sibling support: e.g. "Split 1/2"
  splitIndex = input(0); // 0-based index among split siblings
  totalSplitSiblings = input(0); // Total count of siblings sharing the same splitFromId

  // Unassigned column support for split/merge
  isInUnassignedColumn = input(false); // True when in unassigned column
  canMerge = input(false); // True when this is a split WP that can be merged

  selectChange = output<void>();
  statusChange = output<WorkPackageStatus>();
  cardClick = output<{ shiftKey: boolean; ctrlKey: boolean }>();
  focusActivate = output<void>();
  highlightSiblings = output<string>(); // Emits work package ID to highlight siblings
  splitRequested = output<string>(); // Emits work package ID to split
  mergeRequested = output<string>(); // Emits work package ID to start merge
  estimatedHoursChange = output<number>();

  showStatusDropdown = signal(false);
  showHoursEditor = signal(false);
  draftHours = signal(0);

  get statusConfig() {
    const wp = this.workPackage();
    return STATUS_CONFIG[wp?.status] || STATUS_CONFIG['Draft'];
  }

  get percentage(): number {
    const wp = this.workPackage();
    if (!wp?.totalItems) return 0;
    return Math.round((wp.completedItems / wp.totalItems) * 100);
  }

  get primaryMaterial(): Material | undefined {
    return this.workPackage()?.materials?.[0];
  }

  get displayMaterials(): Material[] {
    const wp = this.workPackage();
    return wp?.materials?.slice(0, 2) || [];
  }

  get materialsOverflow(): number {
    const wp = this.workPackage();
    return Math.max(0, (wp?.materials?.length || 0) - 2);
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

  get estimatedHoursLabel(): string {
    return formatEstimatedHoursLabel(this.currentEstimatedHours);
  }

  get currentEstimatedHours(): number {
    return getEstimatedHoursForArea(this.workPackage(), this.boardWorkAreaSlug());
  }

  getMaterialColor(material: Material): string {
    return MATERIAL_COLORS[material] || '#6a6e79';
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
    this.highlightSiblings.emit(this.workPackage().id);
  }

  onSplitBadgeClick(event: Event): void {
    event.stopPropagation();
    this.highlightSiblings.emit(this.workPackage().splitFromId!);
  }

  /** Check if this WP can be split (only unassigned, non-split WPs) */
  get canSplit(): boolean {
    return this.isInUnassignedColumn() && !this.workPackage().isSplit;
  }

  /** Check if this WP is a split portion */
  get isSplitWP(): boolean {
    return !!this.workPackage().isSplit;
  }

  /** Badge text for split WPs, e.g. "Split 1/2" */
  get splitBadgeText(): string {
    return `Split ${this.splitIndex() + 1}/${this.totalSplitSiblings()}`;
  }

  onSplitClick(event: Event): void {
    event.stopPropagation();
    this.splitRequested.emit(this.workPackage().id);
  }

  onMergeClick(event: Event): void {
    event.stopPropagation();
    this.mergeRequested.emit(this.workPackage().id);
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

  onHoursChipClick(event: MouseEvent): void {
    event.stopPropagation();
    event.preventDefault();
    if (this.showHoursEditor()) {
      return;
    }
    this.draftHours.set(this.currentEstimatedHours);
    this.showHoursEditor.set(true);
    this.scheduleDocumentClickListener();
  }

  onHoursEditorMouseDown(event: MouseEvent): void {
    event.stopPropagation();
  }

  private scheduleDocumentClickListener(): void {
    this.clearDocumentClickListenerTimer();
    this.detachDocumentClickListener();
    this.documentClickListenerTimer = setTimeout(() => {
      this.documentClickListenerTimer = null;
      if (!this.showHoursEditor()) {
        return;
      }
      this.documentClickListener = (event: MouseEvent) => this.onDocumentClick(event);
      document.addEventListener('click', this.documentClickListener, true);
    }, 0);
  }

  private onDocumentClick(event: MouseEvent): void {
    if (!this.showHoursEditor()) {
      this.detachDocumentClickListener();
      return;
    }

    const container = this.hoursEditorRoot()?.nativeElement;
    if (!container) {
      return;
    }

    const clickedInside = event.composedPath().some(
      (node) => node === container || (node instanceof Node && container.contains(node))
    );

    if (!clickedInside) {
      this.closeHoursEditor();
    }
  }

  private clearDocumentClickListenerTimer(): void {
    if (this.documentClickListenerTimer != null) {
      clearTimeout(this.documentClickListenerTimer);
      this.documentClickListenerTimer = null;
    }
  }

  private detachDocumentClickListener(): void {
    if (this.documentClickListener) {
      document.removeEventListener('click', this.documentClickListener, true);
      this.documentClickListener = null;
    }
  }

  onHoursValueChange(event: CustomEvent<number | string> | Event): void {
    const parsed = this.parseModusHours(event);
    if (parsed === 0 && this.draftHours() > 0 && this.isEmptyModusHoursEvent(event)) {
      return;
    }
    this.draftHours.set(parsed);
  }

  private isEmptyModusHoursEvent(event: CustomEvent<unknown> | Event): boolean {
    if (!(event instanceof CustomEvent)) {
      return false;
    }
    const raw = extractModusValue(event as CustomEvent<string>);
    if (raw === '' || raw === '0') {
      return true;
    }
    const detail = event.detail;
    return detail == null || detail === '';
  }

  private parseModusHours(event: CustomEvent<unknown> | Event): number {
    const fromModusValue = extractModusValue(event as CustomEvent<string>);
    if (fromModusValue !== '') {
      return this.normalizeHours(fromModusValue);
    }

    if (event instanceof CustomEvent) {
      const detail = event.detail;
      if (detail != null && typeof detail === 'object' && 'value' in detail) {
        const value = (detail as { value: unknown }).value;
        if (value != null && value !== '') {
          return this.normalizeHours(value);
        }
      }
      if (typeof detail === 'number' || typeof detail === 'string') {
        return this.normalizeHours(detail);
      }
    }

    const target = event.target as HTMLInputElement | null;
    return this.normalizeHours(target?.value);
  }

  private readHoursEditorValue(): number {
    const host = this.hoursNumberInput()?.nativeElement;
    if (host) {
      const elementValue = (host as HTMLElement & { value?: string | number }).value;
      if (elementValue != null && elementValue !== '') {
        return this.normalizeHours(elementValue);
      }

      const shadowInput = host.shadowRoot?.querySelector('input');
      if (shadowInput?.value != null && shadowInput.value !== '') {
        return this.normalizeHours(shadowInput.value);
      }
    }

    return this.normalizeHours(this.draftHours());
  }

  private normalizeHours(raw: unknown): number {
    if (typeof raw === 'number') {
      return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
    }
    const parsed = Number.parseInt(String(raw ?? ''), 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  onHoursEditorKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.closeHoursEditor();
    } else if (event.key === 'Enter') {
      event.stopPropagation();
      event.preventDefault();
      this.commitEstimatedHours();
    }
  }

  onHoursSaveClick(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.commitEstimatedHours();
  }

  private closeHoursEditor(): void {
    this.clearDocumentClickListenerTimer();
    this.detachDocumentClickListener();
    this.showHoursEditor.set(false);
  }

  private commitEstimatedHours(): void {
    const hours = this.readHoursEditorValue();
    this.closeHoursEditor();
    this.estimatedHoursChange.emit(hours);
  }

  onCardClick(event?: MouseEvent): void {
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
