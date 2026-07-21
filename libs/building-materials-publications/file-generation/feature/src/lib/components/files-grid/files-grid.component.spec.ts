import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  Export,
  ExportFileActions,
  ExportFileStatus,
  ExportFileStatusLabel,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { Subject } from 'rxjs';
import { NotificationsManagerService } from '../../services';
import * as DevextremeDatagridUtils from '../../utils/devextreme-datagrid-utils/devextreme-datagrid-utils';

import { FilesGridComponent } from './files-grid.component';

describe('FilesGridComponent', () => {
  let component: FilesGridComponent;
  let fixture: ComponentFixture<FilesGridComponent>;
  let fileGenerationFacadeMock: {
    downloadFile: jest.Mock;
    deleteExport: jest.Mock;
    deletedExportFileName$: any;
    mergeExport: jest.Mock;
  };
  let notificationsManagerMock: { showInfo: jest.Mock; showSuccess: jest.Mock; showWarning: jest.Mock };
  let deletedExportFileName$: Subject<string | null>;

  const mockFiles: Export[] = [
    {
      id: 'export-1',
      fileName: 'Easton Bussman.pdf',
      status: ExportFileStatus.Ready,
      changes: true,
      publicationType: 'ES',
      section: '100',
      page: '1',
      manufacturerName: 'Easton Bussman',
      manufacturerUCC: '000001',
      tscZone: '0',
      cancelDate: '04/22/2026',
      createdAt: '04/22/2026',
      createdByName: 'Test User',
      formatName: 'Test Format',
      fieldSetName: 'Test Field Set',
    },
  ];

  beforeEach(async () => {
    jest.resetAllMocks();

    deletedExportFileName$ = new Subject<string | null>();

    fileGenerationFacadeMock = {
      downloadFile: jest.fn(),
      deleteExport: jest.fn(),
      deletedExportFileName$: deletedExportFileName$.asObservable(),
      mergeExport: jest.fn(),
    };

    notificationsManagerMock = {
      showInfo: jest.fn(),
      showSuccess: jest.fn(),
      showWarning: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [FilesGridComponent],
      providers: [
        {
          provide: FileGenerationFacade,
          useValue: fileGenerationFacadeMock,
        },
        {
          provide: NotificationsManagerService,
          useValue: notificationsManagerMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FilesGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('files', mockFiles);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept files input data', () => {
    expect(component.files()).toEqual(mockFiles);
    expect(component.files()?.length).toBe(1);
    expect(component.files()?.[0].fileName).toBe('Easton Bussman.pdf');
    expect(component.files()?.[0].status).toBe('Ready');
  });

  it('should call downloadFile when action is Export', () => {
    component.executeFileAction(ExportFileActions.Export, mockFiles[0]);

    expect(fileGenerationFacadeMock.downloadFile).toHaveBeenCalledWith('export-1', 'Easton Bussman.pdf');
    expect(notificationsManagerMock.showInfo).toHaveBeenCalledWith(
      'Easton Bussman.pdf',
      'download has started. Please wait.'
    );
  });

  it('should call deleteExport when action is Delete', () => {
    component.executeFileAction(ExportFileActions.Delete, mockFiles[0]);

    expect(fileGenerationFacadeMock.deleteExport).toHaveBeenCalledWith('export-1');
    expect(notificationsManagerMock.showInfo).toHaveBeenCalledWith(
      'Easton Bussman.pdf',
      'delete has started. Please wait.'
    );
  });

  it('should call mergeExport when action is Merge', () => {
    component.executeFileAction(ExportFileActions.Merge, mockFiles[0]);

    expect(fileGenerationFacadeMock.mergeExport).toHaveBeenCalledWith('export-1');
    expect(notificationsManagerMock.showInfo).toHaveBeenCalledWith(
      'Easton Bussman.pdf',
      'file is merging. Please wait.'
    );
  });

  describe('resetFilters', () => {
    it('should return early when dataGrid instance is not available', () => {
      (component as any).dataGrid = undefined;

      expect(() => component.resetFilters()).not.toThrow();
    });

    it('should clear all filters and sorting and set isFilterSortingApplied to false', () => {
      const clearAllFiltersSpy = jest.spyOn(DevextremeDatagridUtils, 'clearAllFilters').mockImplementation();
      const clearAllSortingSpy = jest.spyOn(DevextremeDatagridUtils, 'clearAllSorting').mockImplementation();

      const dataGridMock = {
        instance: {},
      };
      (component as any).dataGrid = dataGridMock;
      component.isFilterSortingApplied.set(true);

      component.resetFilters();

      expect(clearAllFiltersSpy).toHaveBeenCalledWith(dataGridMock);
      expect(clearAllSortingSpy).toHaveBeenCalledWith(dataGridMock);
      expect(component.isFilterSortingApplied()).toBe(false);
    });
  });

  describe('updateFilterSortingAppliedState', () => {
    it('should set isFilterSortingApplied to false when no filter or sorting is applied', () => {
      jest.spyOn(DevextremeDatagridUtils, 'hasFilterApplied').mockReturnValue(false);
      jest.spyOn(DevextremeDatagridUtils, 'hasSortingApplied').mockReturnValue(false);

      (component as any).updateFilterSortingAppliedState();

      expect(component.isFilterSortingApplied()).toBe(false);
    });

    it('should set isFilterSortingApplied to true when a filter is applied', () => {
      jest.spyOn(DevextremeDatagridUtils, 'hasFilterApplied').mockReturnValue(true);
      jest.spyOn(DevextremeDatagridUtils, 'hasSortingApplied').mockReturnValue(false);

      (component as any).updateFilterSortingAppliedState({ fullName: '' });

      expect(component.isFilterSortingApplied()).toBe(true);
    });

    it('should set isFilterSortingApplied to true when sorting is applied', () => {
      jest.spyOn(DevextremeDatagridUtils, 'hasFilterApplied').mockReturnValue(false);
      jest.spyOn(DevextremeDatagridUtils, 'hasSortingApplied').mockReturnValue(true);

      (component as any).updateFilterSortingAppliedState({ fullName: 'columns[0].sortOrder' });

      expect(component.isFilterSortingApplied()).toBe(true);
    });
  });

  describe('deletedFileName effect', () => {
    it('should show success notification when a file is deleted', () => {
      deletedExportFileName$.next('Easton Bussman.pdf');
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).toHaveBeenCalledWith(
        'Easton Bussman.pdf',
        'was successfully deleted.'
      );
    });

    it('should not show success notification when deletedFileName is null', () => {
      deletedExportFileName$.next(null);
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).not.toHaveBeenCalled();
    });
  });

  describe('gridFiltersConfig.status', () => {
    it('should set postProcess on dataSource that maps items with ExportFileStatusLabel text', () => {
      const mockResults = [{ key: ExportFileStatus.Ready }, { key: ExportFileStatus.Failed }];
      const mockOptions = { dataSource: { postProcess: null as any } };

      (component as any).gridFiltersConfig.status(mockOptions);
      const processed = mockOptions.dataSource.postProcess(mockResults);

      expect(processed[0].text).toBe(ExportFileStatusLabel[ExportFileStatus.Ready]);
      expect(processed[1].text).toBe(ExportFileStatusLabel[ExportFileStatus.Failed]);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should register a mouseover capture listener on document', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

      component.ngAfterViewInit();

      expect(addEventListenerSpy).toHaveBeenCalledWith('mouseover', expect.any(Function), true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should remove the mouseover capture listener from document', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseover', expect.any(Function), true);
    });
  });

  describe('onHeaderFilterItemHover', () => {
    let item: HTMLElement;

    beforeEach(() => {
      item = document.createElement('div');
      item.classList.add('dx-item-content', 'dx-list-item-content');
      document.body.appendChild(item);
    });

    afterEach(() => {
      document.body.removeChild(item);
    });

    it('should set title when item text is truncated (scrollWidth > offsetWidth)', () => {
      Object.defineProperty(item, 'scrollWidth', { value: 300, configurable: true });
      Object.defineProperty(item, 'offsetWidth', { value: 200, configurable: true });
      item.innerText = 'Very long file name that overflows';

      (component as any).onHeaderFilterItemHover({ target: item } as unknown as MouseEvent);

      expect(item.title).toBe('Very long file name that overflows');
    });

    it('should clear title when item text is not truncated (scrollWidth <= offsetWidth)', () => {
      item.title = 'old title';
      Object.defineProperty(item, 'scrollWidth', { value: 100, configurable: true });
      Object.defineProperty(item, 'offsetWidth', { value: 200, configurable: true });
      item.innerText = 'Short';

      (component as any).onHeaderFilterItemHover({ target: item } as unknown as MouseEvent);

      expect(item.title).toBe('');
    });

    it('should do nothing when hovered element is not a filter list item', () => {
      const other = document.createElement('div');
      document.body.appendChild(other);

      expect(() =>
        (component as any).onHeaderFilterItemHover({ target: other } as unknown as MouseEvent)
      ).not.toThrow();

      document.body.removeChild(other);
    });
  });

  describe('sortByChanges', () => {
    it('should return 0 when changes is false', () => {
      const file: Export = { ...mockFiles[0], changes: false };

      const result = (component as any).sortByChanges(file);

      expect(result).toBe(0);
    });

    it('should return sum of changesDetails values when changes is true', () => {
      const file: Export = {
        ...mockFiles[0],
        changes: true,
        changesDetails: { increase: 2, decrease: 1, new: 3, changed: 4 },
      };

      const result = (component as any).sortByChanges(file);

      expect(result).toBe(10);
    });
  });

  describe('sortByPage', () => {
    it('should return parsed integer when page is a valid number string', () => {
      const file: Export = { ...mockFiles[0], page: '5' };

      const result = (component as any).sortByPage(file);

      expect(result).toBe(5);
    });

    it('should return Infinity when page is not a valid number string', () => {
      const file: Export = { ...mockFiles[0], page: 'N/A' };

      const result = (component as any).sortByPage(file);

      expect(result).toBe(Infinity);
    });

    it('should return 0 when page is "0"', () => {
      const file: Export = { ...mockFiles[0], page: '0' };

      const result = (component as any).sortByPage(file);

      expect(result).toBe(0);
    });
  });
});
