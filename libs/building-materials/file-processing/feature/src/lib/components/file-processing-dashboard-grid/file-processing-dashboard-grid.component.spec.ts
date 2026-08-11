import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  FILE_JOB_STATUS_ICON,
  FILE_JOB_STATUS_LABEL,
  FileJob,
  FileJobPriority,
  FileJobStepName,
  FileJobStepStatus,
  FileJobStatus,
  User,
  UNASSIGNED_USER_ID,
  UNASSIGNED_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';
import dxTooltip from 'devextreme/ui/tooltip';
import { FileProcessingDashboardGridComponent } from './file-processing-dashboard-grid.component';

jest.mock('devextreme/ui/tooltip', () => {
  const mock = jest.fn();
  (mock as any).inherit = () => mock;
  return { __esModule: true, default: mock };
});

const makeJob = (status: FileJobStatus, overrides: Partial<FileJob> = {}): FileJob =>
  ({
    fileId: 'job-1',
    fileNo: 1,
    fileName: 'file.xlsx',
    manufacturerName: 'Acme',
    status,
    steps: [],
    priority: FileJobPriority.Medium,
    updatedAt: '2026-01-01',
    uploadedBy: 'user@test.com',
    countries: [],
    manufacturerUccNumber: null,
    uploadedAt: '2026-01-01',
    assignedTo: 'user@test.com',
    ...overrides,
  }) as FileJob;

describe('FileProcessingDashboardGridComponent', () => {
  let component: FileProcessingDashboardGridComponent;
  let fixture: ComponentFixture<FileProcessingDashboardGridComponent>;
  let router: { navigate: jest.Mock };

  beforeEach(async () => {
    router = { navigate: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [FileProcessingDashboardGridComponent],
      providers: [{ provide: Router, useValue: router }],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingDashboardGridComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => jest.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('expandAll()', () => {
    it('should call expandRow with wrapped key for each manufacturer group', () => {
      const mockInstance = { expandRow: jest.fn() };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);
      fixture.componentRef.setInput('files', [
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Acme' }),
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Beta' }),
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Acme' }),
      ]);

      component.expandAll();

      expect(mockInstance.expandRow).toHaveBeenCalledWith(['Acme']);
      expect(mockInstance.expandRow).toHaveBeenCalledWith(['Beta']);
      expect(mockInstance.expandRow).toHaveBeenCalledTimes(2);
    });

    it('should set allExpanded to true', () => {
      const mockInstance = { expandRow: jest.fn() };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);

      component.expandAll();

      expect(component.allExpanded()).toBe(true);
    });

    it('should not throw when dataGrid is undefined', () => {
      jest.spyOn(component as any, 'dataGrid').mockReturnValue(undefined);

      expect(() => component.expandAll()).not.toThrow();
    });
  });

  describe('collapseAll()', () => {
    it('should call collapseRow with wrapped key for each manufacturer group', () => {
      const mockInstance = { collapseRow: jest.fn() };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);
      fixture.componentRef.setInput('files', [
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Acme' }),
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Beta' }),
      ]);

      component.collapseAll();

      expect(mockInstance.collapseRow).toHaveBeenCalledWith(['Acme']);
      expect(mockInstance.collapseRow).toHaveBeenCalledWith(['Beta']);
    });

    it('should set allExpanded to false', () => {
      const mockInstance = { collapseRow: jest.fn() };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);
      component.allExpanded.set(true);

      component.collapseAll();

      expect(component.allExpanded()).toBe(false);
    });

    it('should not throw when dataGrid is undefined', () => {
      jest.spyOn(component as any, 'dataGrid').mockReturnValue(undefined);

      expect(() => component.collapseAll()).not.toThrow();
    });
  });

  describe('onRowExpanded()', () => {
    it('should set allExpanded to true when all groups are expanded', () => {
      const mockInstance = { isRowExpanded: jest.fn().mockReturnValue(true) };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);
      fixture.componentRef.setInput('files', [makeJob(FileJobStatus.Completed, { manufacturerName: 'Acme' })]);

      component.onRowExpanded({} as any);

      expect(component.allExpanded()).toBe(true);
    });

    it('should set allExpanded to false when not all groups are expanded', () => {
      const mockInstance = { isRowExpanded: jest.fn().mockReturnValue(false) };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);
      fixture.componentRef.setInput('files', [
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Acme' }),
        makeJob(FileJobStatus.Completed, { manufacturerName: 'Beta' }),
      ]);
      component.allExpanded.set(true);

      component.onRowExpanded({} as any);

      expect(component.allExpanded()).toBe(false);
    });

    it('should not throw when dataGrid is undefined', () => {
      jest.spyOn(component as any, 'dataGrid').mockReturnValue(undefined);

      expect(() => component.onRowExpanded({} as any)).not.toThrow();
    });
  });

  describe('onRowCollapsed()', () => {
    it('should set allExpanded to false', () => {
      component.allExpanded.set(true);

      component.onRowCollapsed({} as any);

      expect(component.allExpanded()).toBe(false);
    });
  });

  describe('activeTooltipId', () => {
    it('should default to null', () => {
      expect(component.activeTooltipId()).toBeNull();
    });
  });

  describe('clearTooltipId()', () => {
    it('should set activeTooltipId to null when it matches the given fileId', () => {
      component.activeTooltipId.set('file-1');

      component.clearTooltipId('file-1');

      expect(component.activeTooltipId()).toBeNull();
    });

    it('should not change activeTooltipId when it does not match the given fileId', () => {
      component.activeTooltipId.set('file-2');

      component.clearTooltipId('file-1');

      expect(component.activeTooltipId()).toBe('file-2');
    });

    it('should not change activeTooltipId when it is already null', () => {
      component.activeTooltipId.set(null);

      component.clearTooltipId('file-1');

      expect(component.activeTooltipId()).toBeNull();
    });
  });

  describe('openStep()', () => {
    it('should navigate to /file-processing/:fileId when not disabled', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        fileId: 'abc-123',
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      });
      component.openStep(file);

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing', 'abc-123']);
    });
  });

  describe('isOpenDisabled()', () => {
    it('returns false when active step has InProgress status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns false when active step has Completed status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns true when active step has NotStarted status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.NotStarted }],
      });

      expect(component.isOpenDisabled(file)).toBe(true);
    });

    it('returns true when active step has Processing status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }],
      });

      expect(component.isOpenDisabled(file)).toBe(true);
    });

    it('returns true when active step has Failed status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Failed }],
      });

      expect(component.isOpenDisabled(file)).toBe(true);
    });

    it('returns false when job status is Failed with RawDataTransformation as active step', () => {
      const file = makeJob(FileJobStatus.Failed, {
        activeStep: FileJobStepName.RawDataTransformation,
        steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Failed }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns false when job status is Failed with BusinessRulesConfiguration as active step', () => {
      const file = makeJob(FileJobStatus.Failed, {
        activeStep: FileJobStepName.BusinessRulesConfiguration,
        steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Failed }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns false when job status is Failed with MatchingAndComparison as active step', () => {
      const file = makeJob(FileJobStatus.Failed, {
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Failed }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns false when job status is Failed with Ingestion as active step', () => {
      const file = makeJob(FileJobStatus.Failed, {
        activeStep: FileJobStepName.Ingestion,
        steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.Failed }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns true when file has no activeStep', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: null,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }],
      });

      expect(component.isOpenDisabled(file)).toBe(true);
    });

    it('returns false when activeStep is BusinessRulesConfiguration with InProgress status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.BusinessRulesConfiguration,
        steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns true when activeStep is Ingestion with InProgress status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Ingestion,
        steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.InProgress }],
      });

      expect(component.isOpenDisabled(file)).toBe(true);
    });

    it('returns false when activeStep is Ingestion with Completed status', () => {
      const file = makeJob(FileJobStatus.InProgress, {
        activeStep: FileJobStepName.Ingestion,
        steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns false when file status is Completed regardless of activeStep or step statuses', () => {
      const file = makeJob(FileJobStatus.Completed, {
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Processing }],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });

    it('returns false when file status is Completed and has no activeStep', () => {
      const file = makeJob(FileJobStatus.Completed, {
        activeStep: null,
        steps: [],
      });

      expect(component.isOpenDisabled(file)).toBe(false);
    });
  });

  describe('resolveManufacturerStatus()', () => {
    const resolve = (jobs: FileJob[], comp: FileProcessingDashboardGridComponent) =>
      (comp as any).resolveManufacturerStatus(jobs);

    it('returns InProgress when any job has InProgress status', () => {
      const jobs = [makeJob(FileJobStatus.InProgress), makeJob(FileJobStatus.Completed)];

      expect(resolve(jobs, component)).toBe(FileJobStatus.InProgress);
    });

    it('returns InProgress even when a Failed job is also present', () => {
      const jobs = [makeJob(FileJobStatus.InProgress), makeJob(FileJobStatus.Failed)];

      expect(resolve(jobs, component)).toBe(FileJobStatus.InProgress);
    });

    it('returns Completed when every job is Completed', () => {
      const jobs = [makeJob(FileJobStatus.Completed), makeJob(FileJobStatus.Completed)];

      expect(resolve(jobs, component)).toBe(FileJobStatus.Completed);
    });

    it('returns Failed when no job is InProgress and at least one is Failed', () => {
      const jobs = [makeJob(FileJobStatus.Failed), makeJob(FileJobStatus.Completed)];

      expect(resolve(jobs, component)).toBe(FileJobStatus.Failed);
    });

    it('returns Terminated as fallback when no other condition matches', () => {
      const jobs = [makeJob(FileJobStatus.Terminated)];

      expect(resolve(jobs, component)).toBe(FileJobStatus.Terminated);
    });
  });

  describe('countByStatus()', () => {
    const count = (jobs: FileJob[], comp: FileProcessingDashboardGridComponent) => (comp as any).countByStatus(jobs);

    it('returns an empty object for an empty array', () => {
      expect(count([], component)).toEqual({});
    });

    it('counts a single job correctly', () => {
      expect(count([makeJob(FileJobStatus.Completed)], component)).toEqual({
        [FileJobStatus.Completed]: 1,
      });
    });

    it('counts multiple jobs with the same status', () => {
      const jobs = [makeJob(FileJobStatus.Completed), makeJob(FileJobStatus.Completed)];

      expect(count(jobs, component)).toEqual({ [FileJobStatus.Completed]: 2 });
    });

    it('counts mixed statuses independently', () => {
      const jobs = [makeJob(FileJobStatus.Completed), makeJob(FileJobStatus.Failed)];

      expect(count(jobs, component)).toEqual({
        [FileJobStatus.Completed]: 1,
        [FileJobStatus.Failed]: 1,
      });
    });
  });

  describe('onGroupCellPrepared()', () => {
    const buildEvent = (rowType: string, dataField: string, key = 'Acme') => {
      const cellElement = document.createElement('div');
      return { rowType, column: { dataField }, data: { key }, cellElement } as any;
    };

    it('returns early when rowType is not group', () => {
      const spy = jest.spyOn(component as any, 'buildStatusBadge');

      component.onGroupCellPrepared(buildEvent('data', 'status'));

      expect(spy).not.toHaveBeenCalled();
    });

    it('returns early when column.dataField is not status', () => {
      const spy = jest.spyOn(component as any, 'buildStatusBadge');

      component.onGroupCellPrepared(buildEvent('group', 'priority'));

      expect(spy).not.toHaveBeenCalled();
    });

    it('calls replaceChildren on the .dx-datagrid-summary-item when present', () => {
      const cellElement = document.createElement('div');
      const summaryItem = document.createElement('div');
      summaryItem.className = 'dx-datagrid-summary-item';
      cellElement.appendChild(summaryItem);
      const replaceChildrenSpy = jest.spyOn(summaryItem, 'replaceChildren');

      const event = {
        rowType: 'group',
        column: { dataField: 'status' },
        data: { key: 'Acme' },
        cellElement,
      } as any;

      component.onGroupCellPrepared(event);

      expect(replaceChildrenSpy).toHaveBeenCalled();
    });

    it('falls back to cellElement when .dx-datagrid-summary-item is absent', () => {
      const cellElement = document.createElement('div');
      const replaceChildrenSpy = jest.spyOn(cellElement, 'replaceChildren');

      const event = {
        rowType: 'group',
        column: { dataField: 'status' },
        data: { key: 'Acme' },
        cellElement,
      } as any;

      component.onGroupCellPrepared(event);

      expect(replaceChildrenSpy).toHaveBeenCalled();
    });

    it('calls resolveManufacturerStatus with files matching the group key', () => {
      const spy = jest.spyOn(component as any, 'resolveManufacturerStatus');
      const acmeJob = makeJob(FileJobStatus.Failed, { manufacturerName: 'Acme' });
      const otherJob = makeJob(FileJobStatus.Completed, { manufacturerName: 'Other' });
      fixture.componentRef.setInput('files', [acmeJob, otherJob]);

      component.onGroupCellPrepared(buildEvent('group', 'status', 'Acme'));

      expect(spy).toHaveBeenCalledWith([acmeJob]);
    });
  });

  describe('createStatusIcon()', () => {
    const create = (status: FileJobStatus, customClass: string, variant?: 'outlined' | 'solid') =>
      (component as any).createStatusIcon(status, customClass, variant);

    it('creates a modus-wc-icon with all correct attributes', () => {
      const icon = create(FileJobStatus.Completed, 'my-class', 'solid');

      expect(icon.tagName.toLowerCase()).toBe('modus-wc-icon');
      expect(icon.getAttribute('size')).toBe('xs');
      expect(icon.getAttribute('name')).toBe(FILE_JOB_STATUS_ICON[FileJobStatus.Completed]);
      expect(icon.getAttribute('custom-class')).toBe('my-class');
      expect(icon.getAttribute('variant')).toBe('solid');
    });

    it('defaults variant to solid when not provided', () => {
      const icon = create(FileJobStatus.Completed, 'my-class');

      expect(icon.getAttribute('variant')).toBe('solid');
    });
  });

  describe('buildStatusBadge()', () => {
    const build = (status: FileJobStatus) => (component as any).buildStatusBadge(status);

    it('applies the correct status CSS class', () => {
      const badge = build(FileJobStatus.Completed);

      expect(badge.className).toContain('completed');
    });

    it('sets the correct label text', () => {
      const badge = build(FileJobStatus.Completed);

      expect(badge.querySelector('.status-label')?.textContent).toBe(FILE_JOB_STATUS_LABEL[FileJobStatus.Completed]);
    });

    it('uses outlined variant for InProgress', () => {
      const badge = build(FileJobStatus.InProgress);

      expect(badge.querySelector('modus-wc-icon')?.getAttribute('variant')).toBe('outlined');
    });

    it('uses solid variant for non-InProgress statuses', () => {
      const badge = build(FileJobStatus.Failed);

      expect(badge.querySelector('modus-wc-icon')?.getAttribute('variant')).toBe('solid');
    });
  });

  describe('buildTooltipRow()', () => {
    const build = (status: FileJobStatus, count: number) => (component as any).buildTooltipRow(status, count);

    it('applies the correct status CSS class to the row', () => {
      const row = build(FileJobStatus.Failed, 1);

      expect(row.className).toContain('failed');
    });

    it('displays the correct label text', () => {
      const row = build(FileJobStatus.Failed, 1);

      expect(row.querySelector('.d-flex.align-items-center span')?.textContent).toBe(
        FILE_JOB_STATUS_LABEL[FileJobStatus.Failed]
      );
    });

    it('displays the count', () => {
      const row = build(FileJobStatus.Completed, 3);

      expect(row.querySelector('.text-body')?.textContent).toBe('3');
    });

    it('uses outlined variant for InProgress', () => {
      const row = build(FileJobStatus.InProgress, 1);

      expect(row.querySelector('modus-wc-icon')?.getAttribute('variant')).toBe('outlined');
    });

    it('uses solid variant for non-InProgress statuses', () => {
      const row = build(FileJobStatus.Failed, 1);

      expect(row.querySelector('modus-wc-icon')?.getAttribute('variant')).toBe('solid');
    });
  });

  describe('buildTooltipContent()', () => {
    const build = (counts: Partial<Record<FileJobStatus, number>>) => (component as any).buildTooltipContent(counts);

    it('renders a row for each status that has a count', () => {
      const counts = { [FileJobStatus.Completed]: 2, [FileJobStatus.Failed]: 1 };

      expect(build(counts).querySelectorAll('.step-row').length).toBe(2);
    });

    it('skips statuses with no count', () => {
      const counts = { [FileJobStatus.Completed]: 2 };

      expect(build(counts).querySelectorAll('.step-row').length).toBe(1);
    });

    it('returns an empty list when no statuses have counts', () => {
      expect(build({}).querySelectorAll('.step-row').length).toBe(0);
    });
  });

  describe('attachGroupStatusTooltip()', () => {
    const tooltipMock = dxTooltip as unknown as jest.Mock;

    beforeEach(() => tooltipMock.mockClear());

    it('instantiates dxTooltip with correct configuration', () => {
      const target = document.createElement('div');
      const jobs = [makeJob(FileJobStatus.Completed)];

      (component as any).attachGroupStatusTooltip(target, jobs);

      const [, opts] = tooltipMock.mock.calls[0];
      expect(opts.target).toBe(target);
      expect(opts.showEvent).toBe('click');
      expect(opts.hideOnOutsideClick).toBe(true);
      expect(opts.width).toBe(180);
    });

    it('contentTemplate appends tooltip content into the content element', () => {
      const target = document.createElement('div');
      const jobs = [makeJob(FileJobStatus.Completed)];

      (component as any).attachGroupStatusTooltip(target, jobs);

      const [, opts] = tooltipMock.mock.calls[0];
      const contentElement = document.createElement('div');
      opts.contentTemplate(contentElement);

      expect(contentElement.children.length).toBeGreaterThan(0);
    });

    it('should stop propagation when the target is clicked', () => {
      const target = document.createElement('div');
      document.body.appendChild(target);
      const jobs = [makeJob(FileJobStatus.Completed)];

      (component as any).attachGroupStatusTooltip(target, jobs);

      const event = new MouseEvent('click', { bubbles: true });
      jest.spyOn(event, 'stopPropagation');
      target.dispatchEvent(event);

      expect(event.stopPropagation).toHaveBeenCalled();
      document.body.removeChild(target);
    });

    it('should reset activeTooltipId to null via onShowing', () => {
      const target = document.createElement('div');
      const jobs = [makeJob(FileJobStatus.Completed)];
      component.activeTooltipId.set('some-id');

      (component as any).attachGroupStatusTooltip(target, jobs);

      const [, opts] = tooltipMock.mock.calls[0];
      opts.onShowing();

      expect(component.activeTooltipId()).toBeNull();
    });
  });

  describe('onPriorityChange()', () => {
    it('should emit metadataChange with priority when e.event is truthy', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onPriorityChange(file, { event: new Event('change'), value: FileJobPriority.High } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-abc', changes: { priority: FileJobPriority.High } });
    });

    it('should not emit metadataChange when e.event is falsy', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onPriorityChange(file, { event: null, value: FileJobPriority.High } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onCountriesChange()', () => {
    it('should emit metadataChange with countries when e.event is truthy and value is non-empty', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-xyz' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const countries = [{ country: 'United States', shortCountry: 'US' }];

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: countries,
        previousValue: [],
        component: { option: jest.fn() },
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-xyz', changes: { countries } });
    });

    it('should not emit metadataChange when e.event is falsy', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onCountriesChange(file, {
        event: null,
        value: [{ country: 'United States', shortCountry: 'US' }],
        previousValue: [],
        component: { option: jest.fn() },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should restore previous value and not emit when e.value is empty', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const previousValue = [{ country: 'United States', shortCountry: 'US' }];
      const optionSpy = jest.fn();

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: [],
        previousValue,
        component: { option: optionSpy },
      } as any);

      expect(optionSpy).toHaveBeenCalledWith('value', previousValue);
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should restore previous value and not emit when e.value is null', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const previousValue = [{ country: 'Canada', shortCountry: 'CA' }];
      const optionSpy = jest.fn();

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: null,
        previousValue,
        component: { option: optionSpy },
      } as any);

      expect(optionSpy).toHaveBeenCalledWith('value', previousValue);
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit metadataChange when e.value contains the same countries as e.previousValue', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: ['US', 'CA'],
        previousValue: ['CA', 'US'],
        component: { option: jest.fn() },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit metadataChange when e.value is identical to e.previousValue', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: ['US'],
        previousValue: ['US'],
        component: { option: jest.fn() },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit when the re-entry guard flag is true', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-xyz' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      (component as any).resettingCountries = true;

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: ['US'],
        previousValue: [],
        component: { option: jest.fn() },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit on the spurious re-entrant call triggered by programmatic value reset', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-xyz' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const previousValue = ['US'];

      const optionMock = jest.fn().mockImplementation((_key: string, val: unknown) => {
        component.onCountriesChange(file, {
          event: new Event('change'),
          value: val,
          previousValue: [],
          component: { option: jest.fn() },
        } as any);
      });

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: [],
        previousValue,
        component: { option: optionMock },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit metadataChange when e.previousValue is null', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-xyz' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onCountriesChange(file, {
        event: new Event('change'),
        value: ['US'],
        previousValue: null,
        component: { option: jest.fn() },
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-xyz', changes: { countries: ['US'] } });
    });
  });

  describe('getCountryLabels()', () => {
    it('should return comma-separated country names', () => {
      const vals = [
        { country: 'United States', shortCountry: 'US' },
        { country: 'Canada', shortCountry: 'CA' },
      ];

      expect(component.getCountryLabels(vals)).toBe('United States, Canada');
    });

    it('should return an empty string for an empty array', () => {
      expect(component.getCountryLabels([])).toBe('');
    });
  });

  describe('downloadRawFile()', () => {
    it('should emit the fileId via the downloadFile output', () => {
      const emittedIds: string[] = [];
      component.downloadFile.subscribe((id) => emittedIds.push(id));
      component.downloadRawFile('file-uuid-abc');
      expect(emittedIds).toEqual(['file-uuid-abc']);
    });

    it('should emit each call independently', () => {
      const emittedIds: string[] = [];
      component.downloadFile.subscribe((id) => emittedIds.push(id));
      component.downloadRawFile('id-1');
      component.downloadRawFile('id-2');
      expect(emittedIds).toEqual(['id-1', 'id-2']);
    });
  });

  describe('onAssigneeChange()', () => {
    const alice: User = { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' };
    const bob: User = { userId: 'u2', firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' };

    it('should emit metadataChange with assignedTo userId when e.event is present', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: UNASSIGNED_USER_ID,
        value: alice,
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-abc', changes: { assignedToUserId: 'u1' } });
    });

    it('should emit empty GUID when Unassigned is selected (unassign)', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: alice,
        value: UNASSIGNED_USER_ID,
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({
        fileId: 'file-abc',
        changes: { assignedToUserId: UNASSIGNED_USER_ID },
      });
    });

    it('should not emit when e.event is undefined', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, { value: alice } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit when the same user is re-selected', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, { event: new Event('change'), previousValue: alice, value: alice } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit and should revert when value is null and previous was also null', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const optionSpy = jest.fn();

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: null,
        value: null,
        component: { option: optionSpy },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(optionSpy).toHaveBeenCalledWith('value', null);
    });

    it('should not emit and should revert when value is null and previous was a real user', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const optionSpy = jest.fn();

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: alice,
        value: null,
        component: { option: optionSpy },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(optionSpy).toHaveBeenCalledWith('value', alice);
    });

    it('should not emit and should revert when value is null and previous was UNASSIGNED', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const optionSpy = jest.fn();

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: UNASSIGNED_USER_ID,
        value: null,
        component: { option: optionSpy },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(optionSpy).toHaveBeenCalledWith('value', UNASSIGNED_USER_ID);
    });

    it('should not emit and should revert when value is null and previous was a ghost string', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const optionSpy = jest.fn();

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: 'Ghost User',
        value: null,
        component: { option: optionSpy },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(optionSpy).toHaveBeenCalledWith('value', 'Ghost User');
    });

    it('should not emit and should revert when value is a typed non-existing name string', () => {
      const file = makeJob(FileJobStatus.InProgress);
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const optionSpy = jest.fn();

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: alice,
        value: 'Non Existing Name',
        component: { option: optionSpy },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(optionSpy).toHaveBeenCalledWith('value', alice);
    });

    it('should not emit when DX re-triggers onAssigneeChange synchronously from within option()', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      // Simulates DX firing onValueChanged with the restored value while still carrying e.event
      const reentrantEvent = {
        event: new Event('change'),
        previousValue: null,
        value: alice,
        component: { option: jest.fn() },
      };
      const optionSpy = jest.fn().mockImplementation(() => {
        component.onAssigneeChange(file, reentrantEvent as any);
      });

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: alice,
        value: null,
        component: { option: optionSpy },
      } as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit when a different user is selected', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, { event: new Event('change'), previousValue: alice, value: bob } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-abc', changes: { assignedToUserId: 'u2' } });
    });

    it('should not emit when previous was a ghost string and Unassigned is selected', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: 'Ghost User',
        value: UNASSIGNED_USER_ID,
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({
        fileId: 'file-abc',
        changes: { assignedToUserId: UNASSIGNED_USER_ID },
      });
    });

    it('should emit when previous was a ghost string and a real user is selected', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: 'Ghost User',
        value: alice,
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-abc', changes: { assignedToUserId: 'u1' } });
    });

    it('should fall back to UNASSIGNED_USER_ID when the selected User has no userId', () => {
      const file = makeJob(FileJobStatus.InProgress, { fileId: 'file-abc' });
      const emitSpy = jest.spyOn(component.metadataChange, 'emit');
      const userWithoutId = { userId: undefined, firstName: 'Ghost', lastName: 'User', email: '' } as unknown as User;

      component.onAssigneeChange(file, {
        event: new Event('change'),
        previousValue: 'some-string',
        value: userWithoutId,
      } as any);

      expect(emitSpy).toHaveBeenCalledWith({ fileId: 'file-abc', changes: { assignedToUserId: UNASSIGNED_USER_ID } });
    });
  });

  describe('getUserDisplayName()', () => {
    it('should return firstName and lastName joined by a space', () => {
      const user: User = { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' };
      expect(component.getUserDisplayName(user)).toBe('Alice Smith');
    });

    it('should return UNASSIGNED_LABEL for UNASSIGNED_USER_ID', () => {
      expect(component.getUserDisplayName(UNASSIGNED_USER_ID)).toBe(UNASSIGNED_LABEL);
    });

    it('should return the string as-is for a ghost string value', () => {
      expect(component.getUserDisplayName('Ghost User')).toBe('Ghost User');
    });

    it('should return UNASSIGNED_LABEL for null', () => {
      expect(component.getUserDisplayName(null)).toBe(UNASSIGNED_LABEL);
    });
  });

  describe('getAssigneeValue()', () => {
    const alice: User = { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' };

    beforeEach(() => {
      fixture.componentRef.setInput('users', [alice]);
    });

    it('should return UNASSIGNED_USER_ID when cellValue is null', () => {
      expect(component.getAssigneeValue(null)).toBe(UNASSIGNED_USER_ID);
    });

    it('should return UNASSIGNED_USER_ID when cellValue is empty string', () => {
      expect(component.getAssigneeValue('')).toBe(UNASSIGNED_USER_ID);
    });

    it('should return the matching User object when the name is in the users list', () => {
      expect(component.getAssigneeValue('Alice Smith')).toEqual({ ...alice, fullName: 'Alice Smith' });
    });

    it('should return the raw string when the name is not in the users list', () => {
      expect(component.getAssigneeValue('Ghost Name')).toBe('Ghost Name');
    });
  });

  describe('onAssigneeCustomItemCreating()', () => {
    it('should set e.customItem to null to prevent storing the typed text', () => {
      const event = { customItem: 'some-text' } as any;

      component.onAssigneeCustomItemCreating(event);

      expect(event.customItem).toBeNull();
    });
  });

  describe('assigneeOptions()', () => {
    it('should prepend UNASSIGNED_USER_ID to the users list and add fullName for full-name search', () => {
      const mockUsers: User[] = [
        { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' },
        { userId: 'u2', firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' },
      ];
      fixture.componentRef.setInput('users', mockUsers);
      expect(component.assigneeOptions()).toEqual([
        UNASSIGNED_USER_ID,
        { ...mockUsers[0], fullName: 'Alice Smith' },
        { ...mockUsers[1], fullName: 'Bob Jones' },
      ]);
    });

    it('should return [UNASSIGNED_USER_ID] when users list is empty', () => {
      fixture.componentRef.setInput('users', []);
      expect(component.assigneeOptions()).toEqual([UNASSIGNED_USER_ID]);
    });
  });

  describe('getUserByName()', () => {
    const mockUsers: User[] = [
      { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' },
      { userId: 'u2', firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' },
    ];

    beforeEach(() => {
      fixture.componentRef.setInput('users', mockUsers);
    });

    it('should return the user whose firstName + lastName matches the given full name', () => {
      expect(component.getUserByName('Alice Smith')).toEqual({ ...mockUsers[0], fullName: 'Alice Smith' });
    });

    it('should return null when no user matches the given full name', () => {
      expect(component.getUserByName('Unknown Person')).toBeNull();
    });

    it('should return null for null fullName', () => {
      expect(component.getUserByName(null)).toBeNull();
    });
  });
});
