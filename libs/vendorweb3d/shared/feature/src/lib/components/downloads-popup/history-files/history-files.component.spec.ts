import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HistoryFilesComponent } from './history-files.component';
import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { of, Subject } from 'rxjs';
import { DOWNLOAD_HISTORY_EMPTY_STATE, DOWNLOAD_HISTORY_PAGINATED_OBJECT } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';
import { ChallengeService, UserAccessLevelFacade, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Column, OptionChangedEvent, RowClickEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';

describe('HistoryFilesComponent', () => {
  let component: HistoryFilesComponent;
  let fixture: ComponentFixture<HistoryFilesComponent>;
  let downloadFilesService: DownloadFilesService;
  let userAccessLevelFacade: UserAccessLevelFacade;

  const mockDataGrid = {
    instance: {
      clearSelection: jest.fn(),
      selectRows: jest.fn(),
      getSelectedRowKeys: jest.fn().mockReturnValue([1, 2]),
    },
  } as unknown as DxDataGridComponent;

  const mockFileDownloadService = {
    clearFilesSelection: new Subject<boolean>(),
  };

  const downloadFilesFacadeMock = {
    downloadHistoryList$: of(DOWNLOAD_HISTORY_EMPTY_STATE),
  };

   const mockUserAccessLevelFacade = {
    hasUnlicensedTIDAccess$: new Subject<boolean>(),
  };

  const rowClickEvent: RowClickEvent = {
    component: {} as RowClickEvent['component'], 
    element: document.createElement('div'), 
    model: {}, 
    data: { id: '1' }, 
    key: '1', 
    values: [],
    rowIndex: 0, 
    columns: [] as Column[], 
    rowType: 'data', 
    rowElement: document.createElement('tr'),
    handled: false, 
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistoryFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [
        { provide: downloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useFactory: () => downloadFilesFacadeMock },
        { provide: UserAccessLevelFacade, useValue: mockUserAccessLevelFacade },
        { provide: ChallengeService, useFactory: () => {} },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryFilesComponent);
    component = fixture.componentInstance;
    component.files = DOWNLOAD_HISTORY_PAGINATED_OBJECT.items;
    downloadFilesService = TestBed.inject(DownloadFilesService);
    userAccessLevelFacade = TestBed.inject(UserAccessLevelFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selected files on selection change', () => {
    const emitSpy = jest.spyOn(component.selectFile, 'emit');
    const event: SelectionChangedEvent = {
      component: {} as SelectionChangedEvent['component'],
      element: document.createElement('div'),
      model: {},
      selectedRowsData: [DOWNLOAD_HISTORY_PAGINATED_OBJECT.items[0]],
      selectedRowKeys: [],
      currentSelectedRowKeys: [], 
      currentDeselectedRowKeys: [],
    };
    component.onSelectionChanged(event);
    expect(emitSpy).toHaveBeenCalledWith(event.selectedRowsData);
  });

  it('should emit the added file ID', () => {
    const emitSpy = jest.spyOn(component.addFile, 'emit');
    component.onAdd(rowClickEvent);
    expect(emitSpy).toHaveBeenCalledWith('1');
  });

  it('should emit the report fitting issues file ID', () => {
    const emitSpy = jest.spyOn(component.reportFittingIssues, 'emit');
    component.onReportFittingIssues(rowClickEvent);
    expect(emitSpy).toHaveBeenCalledWith('1');
  });

  it('should handle selection correctly when adding a file', () => {
    jest.spyOn(component, 'handleSelection');
    component.onAdd(rowClickEvent);
    expect(component.handleSelection).toHaveBeenCalledWith('1');
  });

  it('should clear selection when clearFilesSelection is true', () => {
    component.dataGrid = mockDataGrid as DxDataGridComponent;
    downloadFilesService.clearFilesSelection.next(true);

    fixture.detectChanges();

    expect(mockDataGrid.instance.clearSelection).toHaveBeenCalled();
  });

  it('should handle undefined dataGrid gracefully', () => {
    component.dataGrid = undefined;
    expect(() => component.handleSelection(1)).not.toThrow();
  });

  it('should handle selection and update correctly based on selected keys', () => {
    component.dataGrid = mockDataGrid as DxDataGridComponent;
    (mockDataGrid.instance.getSelectedRowKeys as jest.Mock).mockReturnValue([1, 2, 3]);

    component.handleSelection(4);
    expect(mockDataGrid.instance.clearSelection).toHaveBeenCalled();
    expect(mockDataGrid.instance.selectRows).toHaveBeenCalledWith([1, 2, 3], true);
    expect(component.singleAddedFilesIds).toEqual([]);
  });

  it('should set product file image loaded state', () => {
    component.productFilesImageLoadStateMap = {};

    component.setFileImageLoadedState('testId');

    expect(component.productFilesImageLoadStateMap['testId']).toBeTruthy();
  });

  it('should clear file image loaded state', () => {
    component.productFilesImageLoadStateMap = {
      key1: 'testId',
      key2: 'testId2',
    };

    const mockEvent = {
      fullName: 'paging.pageIndex',
    } as OptionChangedEvent;

    component.clearProductFilesImageLoadStateMap(mockEvent);

    expect(Object.keys(component.productFilesImageLoadStateMap).length).toEqual(0);
  });

  it('should not clear file image loaded state for other events', () => {
    component.productFilesImageLoadStateMap = {
      key1: 'testId',
      key2: 'testId2',
    };

    const mockEvent = {
      fullName: 'some.other.option',
    } as OptionChangedEvent;

    component.clearProductFilesImageLoadStateMap(mockEvent);

    expect(Object.keys(component.productFilesImageLoadStateMap).length).toEqual(2);
  });

  describe('TID authentication without license', () => {
    it('should set isAuthenticatedWithTIDButNoLicense to true when user has unlicensed TID access', () => {
      mockUserAccessLevelFacade.hasUnlicensedTIDAccess$.next(true);
      
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);
    });

    it('should set isAuthenticatedWithTIDButNoLicense to false when user does not have unlicensed TID access', () => {
      mockUserAccessLevelFacade.hasUnlicensedTIDAccess$.next(false);
      
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });

    it('should update isAuthenticatedWithTIDButNoLicense when access level changes', () => {
      mockUserAccessLevelFacade.hasUnlicensedTIDAccess$.next(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);

      mockUserAccessLevelFacade.hasUnlicensedTIDAccess$.next(true);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);

      mockUserAccessLevelFacade.hasUnlicensedTIDAccess$.next(false);
      expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
    });
  });
});
