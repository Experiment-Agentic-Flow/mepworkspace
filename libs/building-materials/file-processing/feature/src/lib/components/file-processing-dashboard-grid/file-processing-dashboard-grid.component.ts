import { Component, computed, inject, input, output, signal, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import {
  DxDataGridComponent,
  DxDataGridModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { CellPreparedEvent, RowCollapsedEvent, RowExpandedEvent } from 'devextreme/ui/data_grid';
import { CustomItemCreatingEvent, ValueChangedEvent } from 'devextreme/ui/select_box';
import { ValueChangedEvent as TagBoxValueChangedEvent } from 'devextreme/ui/tag_box';
import dxTooltip from 'devextreme/ui/tooltip';
import {
  FileJobStatus,
  FileJobStepStatus,
  FILE_JOB_STATUS_ICON,
  FILE_JOB_STATUS_LABEL,
  FileJobPriority,
  COUNTRIES,
  FILE_JOB_PRIORITY_ICON,
  FileJob,
  FileJobStepName,
  FileMetadata,
  User,
  UNASSIGNED_USER_ID,
  UNASSIGNED_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileJobStatusIconPipe } from '../../pipes/file-job-status-icon.pipe';
import { FileJobStatusClassPipe } from '../../pipes/file-job-status-class.pipe';
import { FileJobStatusVariantPipe } from '../../pipes/file-job-status-variant.pipe';
import { FileJobStatusLabelPipe } from '../../pipes/file-job-status-label.pipe';
import { FileJobStatusTooltipPipe } from '../../pipes/file-job-status-tooltip.pipe';
import { FileStatusPopupContentComponent } from '../file-status-popup-content/file-status-popup-content.component';
import { ModusWcIcon, ModusWcTooltip, ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-file-processing-dashboard-grid',
  imports: [
    DxDataGridModule,
    DxSelectBoxModule,
    DxTagBoxModule,
    DxTooltipModule,
    FileJobStatusIconPipe,
    FileJobStatusClassPipe,
    FileJobStatusVariantPipe,
    FileJobStatusLabelPipe,
    FileJobStatusTooltipPipe,
    FileStatusPopupContentComponent,
    ModusWcIcon,
    ModusWcTooltip,
    ModusWcButton,
  ],
  templateUrl: './file-processing-dashboard-grid.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./file-processing-dashboard-grid.component.scss'],
})
export class FileProcessingDashboardGridComponent {
  readonly fileJobStatusLabel = FILE_JOB_STATUS_LABEL;
  readonly fileJobStatusIcon = FILE_JOB_STATUS_ICON;
  readonly FileJobStatus = FileJobStatus;
  readonly unassignedLabel = UNASSIGNED_LABEL;
  readonly unassignedUserId = UNASSIGNED_USER_ID;

  readonly fileJobPriorityIcon = FILE_JOB_PRIORITY_ICON;
  readonly FileJobPriority = FileJobPriority;
  readonly priorities = Object.values(FileJobPriority);
  readonly priorityDropDownOptions = { width: 130, maxHeight: 175 };
  readonly assigneeDropDownOptions = { minWidth: 260, maxHeight: 392 };

  readonly priorityReadOnlyStatuses = new Set([
    FileJobStatus.Completed,
    FileJobStatus.Failed,
    FileJobStatus.Terminated,
  ]);

  readonly countryOptions = COUNTRIES;

  readonly files = input<FileJob[]>([]);
  readonly users = input<User[]>([]);
  private readonly enrichedUsers = computed(() =>
    this.users().map((u) => ({ ...u, fullName: `${u.firstName} ${u.lastName}` }))
  );
  readonly assigneeOptions = computed(() => [UNASSIGNED_USER_ID, ...this.enrichedUsers()]);
  readonly metadataChange = output<{ fileId: string; changes: Partial<FileMetadata> }>();
  readonly downloadFile = output<string>();

  private readonly dataGrid = viewChild<DxDataGridComponent>('dataGrid');
  private readonly router = inject(Router);
  private resettingCountries = false;
  private resettingAssignee = false;

  private readonly allGroupKeys = computed(() => [...new Set(this.files().map((f) => f.manufacturerName))]);

  readonly allExpanded = signal(true);
  readonly activeTooltipId = signal<string | null>(null);

  expandAll(): void {
    const instance = this.dataGrid()?.instance;
    if (!instance) {
      return;
    }
    this.allGroupKeys().forEach((key) => instance.expandRow([key]));
    this.allExpanded.set(true);
  }

  collapseAll(): void {
    const instance = this.dataGrid()?.instance;
    if (!instance) {
      return;
    }
    this.allGroupKeys().forEach((key) => instance.collapseRow([key]));
    this.allExpanded.set(false);
  }

  onRowExpanded(_event: RowExpandedEvent<FileJob>): void {
    const instance = this.dataGrid()?.instance;
    if (!instance) {
      return;
    }
    const allExpanded = this.allGroupKeys().every((key) => instance.isRowExpanded([key]));
    this.allExpanded.set(allExpanded);
  }

  onRowCollapsed(_event: RowCollapsedEvent<FileJob>): void {
    this.allExpanded.set(false);
  }

  openStep(file: FileJob): void {
    this.router.navigate(['/file-processing', file.fileId]);
  }

  onPriorityChange(file: FileJob, e: ValueChangedEvent): void {
    if (!e.event) {
      return;
    }
    this.metadataChange.emit({ fileId: file.fileId, changes: { priority: e.value } });
  }

  onAssigneeChange(file: FileJob, e: ValueChangedEvent): void {
    if (this.resettingAssignee) {
      return;
    }

    if (!e.event) {
      return;
    }

    if (e.value == null || (typeof e.value === 'string' && e.value !== UNASSIGNED_USER_ID)) {
      this.resettingAssignee = true;
      e.component.option('value', e.previousValue);
      this.resettingAssignee = false;
      return;
    }

    const toId = (v: User | string): string => (typeof v === 'string' ? v : (v?.userId ?? UNASSIGNED_USER_ID));

    const prevId = toId(e.previousValue);
    const nextId = toId(e.value);
    if (prevId === nextId) {
      return;
    }
    this.metadataChange.emit({
      fileId: file.fileId,
      changes: { assignedToUserId: nextId },
    });
  }

  getUserDisplayName(user: User | string | null): string {
    if (user === UNASSIGNED_USER_ID) {
      return UNASSIGNED_LABEL;
    }
    if (typeof user === 'string') {
      return user;
    }
    return user ? `${user.firstName} ${user.lastName}` : UNASSIGNED_LABEL;
  }

  getUserByName(fullName: string | null): User | null {
    if (!fullName) {
      return null;
    }
    return this.enrichedUsers().find((u) => u.fullName === fullName) ?? null;
  }

  getAssigneeValue(cellValue: string | null): User | string {
    if (!cellValue) {
      return UNASSIGNED_USER_ID;
    }
    return this.getUserByName(cellValue) ?? cellValue;
  }

  onAssigneeCustomItemCreating(e: CustomItemCreatingEvent): void {
    e.customItem = null;
  }

  getCountryLabels(vals: Array<{ country: string; shortCountry: string }>): string {
    return vals.map((v) => v.country).join(', ');
  }

  onCountriesChange(file: FileJob, e: TagBoxValueChangedEvent): void {
    if (this.resettingCountries) {
      return;
    }

    if (!e.event) {
      return;
    }

    if (!e.value?.length) {
      this.resettingCountries = true;
      e.component.option('value', e.previousValue);
      this.resettingCountries = false;
      return;
    }

    const curr: string[] = e.value;
    const prev: string[] = e.previousValue ?? [];
    if (curr.length === prev.length && curr.every((v) => prev.includes(v))) {
      return;
    }

    this.metadataChange.emit({ fileId: file.fileId, changes: { countries: e.value } });
  }

  clearTooltipId(fileId: string): void {
    if (this.activeTooltipId() === fileId) {
      this.activeTooltipId.set(null);
    }
  }

  downloadRawFile(fileId: string): void {
    this.downloadFile.emit(fileId);
  }

  isOpenDisabled(file: FileJob): boolean {
    if (file.status === FileJobStatus.Completed || file.status === FileJobStatus.Failed) {
      return false;
    }

    if (!file.activeStep) {
      return true;
    }

    const activeStepStatus = file.steps.find((step) => step.name === file.activeStep)?.status;
    return (
      activeStepStatus === FileJobStepStatus.Processing ||
      activeStepStatus === FileJobStepStatus.NotStarted ||
      activeStepStatus === FileJobStepStatus.Failed ||
      (file.activeStep === FileJobStepName.Ingestion && activeStepStatus === FileJobStepStatus.InProgress)
    );
  }

  onGroupCellPrepared(event: CellPreparedEvent<FileJob>): void {
    if (event.rowType !== 'group' || event.column.dataField !== 'status') {
      return;
    }

    const groupData = event.data as unknown as { key: string };
    const jobs = this.files().filter((file) => file.manufacturerName === groupData.key);
    const status = this.resolveManufacturerStatus(jobs);

    const container = (event.cellElement.querySelector('.dx-datagrid-summary-item') ??
      event.cellElement) as HTMLElement;

    const badge = this.buildStatusBadge(status);
    container.replaceChildren(badge);
    this.attachGroupStatusTooltip(badge, jobs);
  }

  private resolveManufacturerStatus(jobs: FileJob[]): FileJobStatus {
    if (jobs.some((job) => job.status === FileJobStatus.InProgress)) {
      return FileJobStatus.InProgress;
    }

    if (jobs.every((job) => job.status === FileJobStatus.Completed)) {
      return FileJobStatus.Completed;
    }

    if (jobs.some((job) => job.status === FileJobStatus.Failed)) {
      return FileJobStatus.Failed;
    }

    return FileJobStatus.Terminated;
  }

  private buildStatusBadge(status: FileJobStatus): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = `status-cell ml-3 ${status.toLowerCase()}`;

    const label = document.createElement('span');
    label.className = 'status-label';
    label.textContent = this.fileJobStatusLabel[status];

    const variant = status === FileJobStatus.InProgress ? 'outlined' : 'solid';
    wrapper.append(this.createStatusIcon(status, 'status-icon mr-1 mt-1', variant), label);
    return wrapper;
  }

  private attachGroupStatusTooltip(target: HTMLElement, jobs: FileJob[]): void {
    const statusCounts = this.countByStatus(jobs);

    target.addEventListener('click', (e) => e.stopPropagation());

    const tooltipHost = document.createElement('div');
    target.appendChild(tooltipHost);

    new dxTooltip(tooltipHost, {
      target,
      showEvent: 'click',
      hideOnOutsideClick: true,
      width: 180,
      onShowing: () => {
        this.activeTooltipId.set(null);
      },
      contentTemplate: (contentElement) => {
        contentElement.append(this.buildTooltipContent(statusCounts));
      },
    });
  }

  private countByStatus(jobs: FileJob[]): Partial<Record<FileJobStatus, number>> {
    const counts: Partial<Record<FileJobStatus, number>> = {};
    for (const job of jobs) {
      counts[job.status] = (counts[job.status] ?? 0) + 1;
    }
    return counts;
  }

  private buildTooltipContent(statusCounts: Partial<Record<FileJobStatus, number>>): HTMLElement {
    const list = document.createElement('div');
    list.className = 'd-flex flex-column';

    for (const status of Object.values(FileJobStatus)) {
      const count = statusCounts[status];
      if (!count) {
        continue;
      }
      list.append(this.buildTooltipRow(status, count));
    }

    return list;
  }

  private buildTooltipRow(status: FileJobStatus, count: number): HTMLElement {
    const row = document.createElement('div');
    row.className = `step-row d-flex justify-content-between p-1 ${status.toLowerCase()}`;

    const left = document.createElement('div');
    left.className = 'd-flex align-items-center';

    const label = document.createElement('span');
    label.textContent = this.fileJobStatusLabel[status];

    const variant = status === FileJobStatus.InProgress ? 'outlined' : 'solid';
    left.append(this.createStatusIcon(status, 'mr-2', variant), label);

    const countEl = document.createElement('span');
    countEl.className = 'text-body';
    countEl.textContent = String(count);

    row.append(left, countEl);
    return row;
  }

  private createStatusIcon(
    status: FileJobStatus,
    customClass: string,
    variant: 'outlined' | 'solid' = 'solid'
  ): HTMLElement {
    const icon = document.createElement('modus-wc-icon');
    icon.setAttribute('size', 'xs');
    icon.setAttribute('name', this.fileJobStatusIcon[status]);
    icon.setAttribute('custom-class', customClass);
    icon.setAttribute('variant', variant);
    return icon;
  }
}
