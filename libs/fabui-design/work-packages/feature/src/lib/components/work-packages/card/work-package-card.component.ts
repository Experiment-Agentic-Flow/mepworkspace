import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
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
    WorkPackageDepartmentStatusComponent,
  ],
  templateUrl: './work-package-card.component.html',
  styleUrls: ['./work-package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageCardComponent {
  private shopStructure = inject(ShopStructureService);
  private readonly featureVisibility = inject(FeatureVisibilityService);

  workPackage = input.required<WorkPackage>();
  project = input<Project | undefined>(undefined);
  isSelected = input(false);
  showCheckbox = input(true); // Set to false in Prioritize view
  /** Lighter, denser layout for prioritization board (matches workshop overview cards). */
  compact = input(false);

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

  showStatusDropdown = signal(false);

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
