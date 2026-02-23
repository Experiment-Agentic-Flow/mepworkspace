import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcCheckboxComponent,
  ModusWcProgressComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  WorkPackage,
  WorkPackageStatus,
  STATUS_CONFIG,
  MATERIAL_COLORS,
  Material,
  Project,
} from '@hcworkspace/fabui-design/work-packages/data-access';

/** Workshop-type tags that indicate which workshop a WP should go to */
const WORKSHOP_TAGS = ['Threaded', 'Welded', 'Solvent Weld', 'Pro Press', 'Soldered', 'Support', 'Hangers'];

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
  ],
  templateUrl: './work-package-card.component.html',
  styleUrls: ['./work-package-card.component.scss'],
})
export class WorkPackageCardComponent {
  @Input() workPackage!: WorkPackage;
  @Input() project?: Project;
  @Input() isSelected = false;
  @Input() showCheckbox = true; // Set to false in Prioritize view
  
  // Multi-workshop support: indicates which instance this is (e.g., 1 of 2)
  @Input() instanceIndex = 0; // 0-based index of this instance
  @Input() totalInstances = 1; // Total number of instances across workshops
  @Input() isSiblingHighlighted = false; // True when a sibling card is being highlighted
  
  // Unassigned column support for split/merge
  @Input() isInUnassignedColumn = false; // True when in unassigned column
  @Input() canMerge = false; // True when this is a split WP that can be merged

  @Output() selectChange = new EventEmitter<void>();
  @Output() statusChange = new EventEmitter<WorkPackageStatus>();
  @Output() cardClick = new EventEmitter<{ shiftKey: boolean; ctrlKey: boolean }>();
  @Output() highlightSiblings = new EventEmitter<string>(); // Emits work package ID to highlight siblings
  @Output() splitRequested = new EventEmitter<string>(); // Emits work package ID to split
  @Output() mergeRequested = new EventEmitter<string>(); // Emits work package ID to start merge

  showStatusDropdown = signal(false);

  get statusConfig() {
    return STATUS_CONFIG[this.workPackage?.status] || STATUS_CONFIG['Draft'];
  }

  get percentage(): number {
    if (!this.workPackage?.totalItems) return 0;
    return Math.round((this.workPackage.completedItems / this.workPackage.totalItems) * 100);
  }

  get displayMaterials(): Material[] {
    return this.workPackage?.materials?.slice(0, 2) || [];
  }

  get materialsOverflow(): number {
    return Math.max(0, (this.workPackage?.materials?.length || 0) - 2);
  }

  /** Get workshop-type tags (indicate which workshop WP should go to) */
  get workshopTags(): string[] {
    return this.workPackage?.tags?.filter(tag => WORKSHOP_TAGS.includes(tag)) || [];
  }

  get displayWorkshopTags(): string[] {
    return this.workshopTags.slice(0, 2);
  }

  get workshopTagsOverflow(): number {
    return Math.max(0, this.workshopTags.length - 2);
  }

  /** Get general tags (non-workshop categorization) */
  get generalTags(): string[] {
    return this.workPackage?.tags?.filter(tag => !WORKSHOP_TAGS.includes(tag)) || [];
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
    return this.totalInstances > 1;
  }

  /** Get the badge text (e.g., "1/2") */
  get multiWorkshopBadge(): string {
    return `${this.instanceIndex + 1}/${this.totalInstances}`;
  }

  onMultiWorkshopBadgeClick(event: Event): void {
    event.stopPropagation();
    this.highlightSiblings.emit(this.workPackage.id);
  }

  /** Check if this WP can be split (only unassigned, non-split WPs) */
  get canSplit(): boolean {
    return this.isInUnassignedColumn && !this.workPackage.isSplit;
  }

  /** Check if this WP is a split portion */
  get isSplitWP(): boolean {
    return !!this.workPackage.isSplit;
  }

  onSplitClick(event: Event): void {
    event.stopPropagation();
    this.splitRequested.emit(this.workPackage.id);
  }

  onMergeClick(event: Event): void {
    event.stopPropagation();
    this.mergeRequested.emit(this.workPackage.id);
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
    if (this.workPackage.status !== status) {
      this.statusChange.emit(status);
    }
  }

  onCardClick(event?: MouseEvent): void {
    // Emit click event with modifier key info for multi-selection
    this.cardClick.emit({
      shiftKey: event?.shiftKey ?? false,
      ctrlKey: (event?.ctrlKey || event?.metaKey) ?? false,
    });
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  isPastDue(dueDate: Date | string | undefined): boolean {
    if (!dueDate) return false;
    const d = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
    return d < new Date();
  }

  statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value: value as WorkPackageStatus,
    label: config.label,
    icon: config.icon,
    bgColor: config.bgColor,
    textColor: config.textColor,
  }));
}
