import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { UploadsGridComponent } from './uploads-grid.component';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { DxiColumnModule } from 'devextreme-angular/ui/nested';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { Store } from '@ngrx/store';
import { RowClickEvent } from 'devextreme/ui/data_grid';

describe('UploadsGridComponent', () => {
  let component: UploadsGridComponent;
  let fixture: ComponentFixture<UploadsGridComponent>;
  let uploadsFacade: any;
  let storeStub: any;

  const mockUploads = {
    pageNumber: 1,
    pageSize: 10,
    totalItems: 1,
    items: [
      {
        id: 2,
        fileName: 'test2.csv',
        uploadedAt: new Date(),
        status: 'Processing',
        downloadUrl: 'some-url',
      },
    ],
  };

  beforeEach(async () => {
    uploadsFacade = {
      fileUploads$: of(mockUploads),
      loadFileUploads: jest.fn(),
      resetReloadFileUploads: jest.fn(),
      clearFileUploads: jest.fn(),
      deleteFile: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(false)),
    };

    await TestBed.configureTestingModule({
      providers: [
        { provide: MaterialsGptUploadsFacade, useValue: uploadsFacade },
        { provide: Store, useValue: storeStub },
      ],
      imports: [DxDataGridModule, DxiColumnModule, UploadsGridComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;

    component.dataGrid = {
      instance: {
        pageIndex: jest.fn(),
        refresh: jest.fn(),
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;

    fixture.detectChanges();
  });

  it('should handle reloadUploads=true and call all reload methods', () => {
    storeStub.select = jest.fn().mockReturnValue(of(true));
    const clearFileUploadsSpy = jest.spyOn(uploadsFacade, 'clearFileUploads');
    const pageIndexSpy = jest.spyOn(component.dataGrid.instance, 'pageIndex');
    const refreshSpy = jest.spyOn(component.dataGrid.instance, 'refresh');
    const resetReloadFileUploadsSpy = jest.spyOn(uploadsFacade, 'resetReloadFileUploads');

    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: pageIndexSpy,
        refresh: refreshSpy,
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();

    component.ngOnInit();

    expect(clearFileUploadsSpy).toHaveBeenCalled();
    expect(pageIndexSpy).toHaveBeenCalledWith(0);
    expect(refreshSpy).toHaveBeenCalled();
    expect(resetReloadFileUploadsSpy).toHaveBeenCalled();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dataSource and emit totalResultCount', async () => {
    const emitSpy = jest.spyOn(component.totalResultCountChange, 'emit');
    const defaultSort = [{ selector: 'uploadedAt', desc: false }];
    component.ngOnInit();

    const result = await component.dataSource.load({ skip: 0, take: 10, sort: defaultSort });

    expect(uploadsFacade.loadFileUploads).toHaveBeenCalledWith(10, 1, 'dateUploaded', 'asc');
    expect(result).toEqual({
      data: mockUploads.items,
      totalCount: mockUploads.totalItems,
    });
    expect(component.totalResultCount).toBe(mockUploads.totalItems);
    expect(emitSpy).toHaveBeenCalledWith(mockUploads.totalItems);
  });

  it('should call updateDimensions after data is loaded and timeout completes', fakeAsync(() => {
    const updateDimensionsSpy = jest.spyOn(component.dataGrid.instance!, 'updateDimensions');
    const defaultSort = [{ selector: 'uploadedAt', desc: false }];

    component.ngOnInit();

    component.dataSource.load({ skip: 0, take: 10, sort: defaultSort });

    flushMicrotasks();

    tick();
    expect(updateDimensionsSpy).toHaveBeenCalled();
  }));

  it('should open confirmation popup and store id/name when delete()  is called', () => {
    const event = {
      data: { id: 1, fileName: 'test' },
    } as unknown as RowClickEvent;

    expect(component.showConfirmationPopup).toBeFalsy();
    component.delete(event);

    expect(component.showConfirmationPopup).toBe(true);
    expect(component.deleteFileId).toBe(1);
    expect(component.deleteFileName).toBe('test');
  });

  it('should hide popup when closeConfirmationPopup() is called', () => {
    component.showConfirmationPopup = true;

    component.closeConfirmationPopup();

    expect(component.showConfirmationPopup).toBe(false);
  });

  it('should call deleteFile with stored id/name and hide popup when deleteFile() is called', () => {
    component.deleteFileId = 1;
    component.deleteFileName = 'test';
    component.showConfirmationPopup = true;

    component.deleteFile();

    expect(uploadsFacade.deleteFile).toHaveBeenCalledTimes(1);
    expect(uploadsFacade.deleteFile).toHaveBeenCalledWith(1, 'test');
    expect(component.showConfirmationPopup).toBe(false);
  });
});

describe('UploadsGridComponent sorting and data clearing', () => {
  let component: UploadsGridComponent;
  let uploadsFacade: any;
  let fixture: ComponentFixture<UploadsGridComponent>;

  beforeEach(async () => {
    uploadsFacade = {
      fileUploads$: of({ pageNumber: 1, pageSize: 10, totalItems: 0, items: [] }),
      loadFileUploads: jest.fn(),
      clearFileUploads: jest.fn(),
    };
    await TestBed.configureTestingModule({
      providers: [
        { provide: MaterialsGptUploadsFacade, useValue: uploadsFacade },
        { provide: Store, useValue: { select: jest.fn().mockReturnValue(of(false)) } },
      ],
      imports: [DxDataGridModule, DxiColumnModule, UploadsGridComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: jest.fn(),
        refresh: jest.fn(),
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();
  });

  it('should map sortBy and sortDirection correctly', () => {
    expect(component['mapSortBy']('fileName')).toBe('fileName');
    expect(component['mapSortBy']('uploadedAt')).toBe('dateUploaded');
    expect(component['mapSortBy']('dateUploaded')).toBe('dateUploaded');
    expect(component['mapSortBy']('status')).toBe('status');
    expect(component['mapSortBy']('documentType')).toBe('documentType');
    expect(component['mapSortBy']('unknown')).toBeNull();
    expect(component['mapSortDirection'](true)).toBe('desc');
    expect(component['mapSortDirection'](false)).toBe('asc');
  });

  it('should clear data before loading new data', async () => {
    const clearSpy = jest.spyOn(uploadsFacade, 'clearFileUploads');
    const loadSpy = jest.spyOn(uploadsFacade, 'loadFileUploads');
    component.ngOnInit();
    await component.dataSource.load({ skip: 0, take: 10, sort: [{ selector: 'fileName', desc: false }] });
    expect(clearSpy).toHaveBeenCalled();
    expect(loadSpy).toHaveBeenCalledWith(10, 1, 'fileName', 'asc');
  });

  it('should handle sort mapping for descending', async () => {
    const loadSpy = jest.spyOn(uploadsFacade, 'loadFileUploads');
    component.ngOnInit();
    await component.dataSource.load({ skip: 0, take: 10, sort: [{ selector: 'status', desc: true }] });
    expect(loadSpy).toHaveBeenCalledWith(10, 1, 'status', 'desc');
  });
});
