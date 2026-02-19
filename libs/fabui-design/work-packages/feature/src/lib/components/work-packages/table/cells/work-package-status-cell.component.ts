import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  ElementRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  WorkPackageStatus,
  STATUS_CONFIG,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-work-package-status-cell',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './work-package-status-cell.component.html',
  styleUrls: ['./work-package-status-cell.component.scss']
})
export class WorkPackageStatusCellComponent {
  private elementRef = inject(ElementRef);

  @Input() status!: WorkPackageStatus;
  @Input() isEditing = false;
  @Output() statusSelect = new EventEmitter<WorkPackageStatus>();

  statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value: value as WorkPackageStatus,
    label: config.label,
    icon: config.icon,
    bgColor: config.bgColor,
    textColor: config.textColor,
  }));

  getStatusConfig(status: WorkPackageStatus) {
    return STATUS_CONFIG[status] || STATUS_CONFIG['Draft'];
  }

  onOptionClick(status: WorkPackageStatus): void {
    this.statusSelect.emit(status);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isEditing && !this.elementRef.nativeElement.contains(event.target)) {
      this.statusSelect.emit(this.status); // Close without change
    }
  }
}
