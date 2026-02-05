import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import {
  WorkPackage,
  WorkPackageStatus,
  STATUS_CONFIG,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project, Workshop } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackageStatusCellComponent } from './cells/work-package-status-cell.component';
import { WorkPackageProjectCellComponent } from './cells/work-package-project-cell.component';
import { WorkPackageProgressCellComponent } from './cells/work-package-progress-cell.component';
import { WorkPackageMaterialsCellComponent } from './cells/work-package-materials-cell.component';
import { WorkPackageTagsCellComponent } from './cells/work-package-tags-cell.component';
import { WorkPackageWorkshopsCellComponent } from './cells/work-package-workshops-cell.component';

@Component({
  selector: 'fabui-work-packages-table',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    WorkPackageStatusCellComponent,
    WorkPackageProjectCellComponent,
    WorkPackageProgressCellComponent,
    WorkPackageMaterialsCellComponent,
    WorkPackageTagsCellComponent,
    WorkPackageWorkshopsCellComponent,
  ],
  templateUrl: './work-packages-table.component.html',
  styleUrls: ['./work-packages-table.component.scss'],
})
export class WorkPackagesTableComponent {
  @ViewChild('dataGrid', { static: false }) dataGrid!: DxDataGridComponent;

  @Input() workPackages: WorkPackage[] = [];
  @Input() projects: Project[] = [];
  @Input() workshops: Workshop[] = [];
  @Input() selectedIds: Set<string> = new Set();
  @Input() currentPage = 1;
  @Input() pageSize = 25;
  @Input() totalCount = 0;

  @Output() selectionChange = new EventEmitter<Set<string>>();
  @Output() statusChange = new EventEmitter<{ id: string; status: WorkPackageStatus }>();
  @Output() priorityChange = new EventEmitter<{ id: string; priority: number }>();
  @Output() workshopChange = new EventEmitter<{ id: string; workshopSlug: string }>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  readonly pageSizes = [25, 50, 100];
  readonly statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }));

  // Track which row is being edited
  editingRowId = signal<string | null>(null);

  getProject(projectId: string): Project | undefined {
    return this.projects.find((p) => p.id === projectId);
  }

  getWorkshop(slug: string): Workshop | undefined {
    return this.workshops.find((w) => w.slug === slug);
  }

  onSelectionChanged(e: { selectedRowKeys: string[] }): void {
    this.selectionChange.emit(new Set(e.selectedRowKeys));
  }

  onStatusCellClick(workPackage: WorkPackage): void {
    this.editingRowId.set(workPackage.id);
  }

  onStatusSelect(workPackage: WorkPackage, status: WorkPackageStatus): void {
    this.editingRowId.set(null);
    if (workPackage.status !== status) {
      this.statusChange.emit({ id: workPackage.id, status });
    }
  }

  onPageIndexChange(pageIndex: number): void {
    this.pageChange.emit(pageIndex + 1); // Convert to 1-based
  }

  onPageSizeChange(size: number): void {
    this.pageSizeChange.emit(size);
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '—';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  isPastDue(dueDate: Date | string | undefined): boolean {
    if (!dueDate) return false;
    const d = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
    return d < new Date();
  }
}
