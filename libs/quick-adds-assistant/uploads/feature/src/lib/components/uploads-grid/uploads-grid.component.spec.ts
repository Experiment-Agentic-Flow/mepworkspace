import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { UploadsGridComponent } from './uploads-grid.component';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { DxiColumnModule } from 'devextreme-angular/ui/nested';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { of, Subject } from 'rxjs';
import { QuickAddsAssistantUploadsFacade, UploadsService } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { Store } from '@ngrx/store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { MockStore } from '@ngrx/store/testing';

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

  const uploadsService = {
    downloadFile: jest.fn(),
  };

  beforeEach(async () => {
    uploadsFacade = {
      fileUploads$: of(mockUploads),
      loadFileUploads: jest.fn(),
      resetReloadFileUploads: jest.fn(),
      clearFileUploads: jest.fn(),
      pauseFileUpload: jest.fn(),
      resumeFileUpload: jest.fn(),
      cancelFileUpload: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(false)),
    };

    await TestBed.configureTestingModule({
      declarations: [UploadsGridComponent],
      providers: [
        { provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacade },
        { provide: UploadsService, useValue: uploadsService },
        { provide: Store, useValue: storeStub },
        provideZoneChangeDetection(),
      ],
      imports: [DxDataGridModule, DxiColumnModule],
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
    component.ngOnInit();

    const result = await component.dataSource.load({ skip: 0, take: 10 });

    expect(uploadsFacade.loadFileUploads).toHaveBeenCalledWith(10, 1);
    expect(result).toEqual({
      data: mockUploads.items,
      totalCount: mockUploads.totalItems,
    });
    expect(component.totalResultCount).toBe(mockUploads.totalItems);
    expect(emitSpy).toHaveBeenCalledWith(mockUploads.totalItems);
  });

  it('should call updateDimensions after data is loaded and timeout completes', fakeAsync(() => {
    const updateDimensionsSpy = jest.spyOn(component.dataGrid.instance!, 'updateDimensions');

    component.ngOnInit();

    component.dataSource.load({ skip: 0, take: 10 });

    flushMicrotasks();

    tick();
    expect(updateDimensionsSpy).toHaveBeenCalled();
  }));

  it('should call downloadFile with correct arguments on download()', () => {
    const event = {
      data: {
        downloadUrl: 'mock-url',
        fileName: 'mock-file.csv',
      },
    };
    component.download(event as RowClickEvent);
    expect(uploadsService.downloadFile).toHaveBeenCalledWith('mock-url');
  });

  it('should open confirmation popup and store id/name when cancel()  is called', () => {
    const event = {
      data: { id: 1, fileName: 'test' },
    } as unknown as RowClickEvent;

    expect(component.showConfirmationPopup).toBeFalsy();
    component.cancel(event);

    expect(component.showConfirmationPopup).toBe(true);
    expect(component.selectedUploadId).toBe(1);
    expect(component.selectedUploadName).toBe('test');
  });

  it('should call pauseFileUpload with id and fileName when pause() is called', () => {
    const event = {
      data: { id: 1, fileName: 'test' },
    } as unknown as RowClickEvent;

    component.pause(event);

    expect(uploadsFacade.pauseFileUpload).toHaveBeenCalledTimes(1);
    expect(uploadsFacade.pauseFileUpload).toHaveBeenCalledWith(1, 'test');
  });

  it('should call resumeFileUpload with id when resume() is called', () => {
    const event = {
      data: { id: 1 },
    } as unknown as RowClickEvent;

    component.resume(event);

    expect(uploadsFacade.resumeFileUpload).toHaveBeenCalledTimes(1);
    expect(uploadsFacade.resumeFileUpload).toHaveBeenCalledWith(1);
  });

  it('should hide popup when closeConfirmationPopup() is called', () => {
    component.showConfirmationPopup = true;

    component.closeConfirmationPopup();

    expect(component.showConfirmationPopup).toBe(false);
  });

  it('should call cancelFileUpload with stored id/name and hide popup when cancelFileProcessing() is called', () => {
    component.selectedUploadId = 1;
    component.selectedUploadName = 'test';
    component.showConfirmationPopup = true;

    component.cancelFileProcessing();

    expect(uploadsFacade.cancelFileUpload).toHaveBeenCalledTimes(1);
    expect(uploadsFacade.cancelFileUpload).toHaveBeenCalledWith(1, 'test');
    expect(component.showConfirmationPopup).toBe(false);
  });
});
