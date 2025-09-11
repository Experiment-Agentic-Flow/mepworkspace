import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { ReportsGridComponent } from './reports-grid.component';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { of } from 'rxjs';
import { QuickAddsAssistantUploadsFacade, UploadsService } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { ReportTypes } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';

describe('ReportsGridComponent', () => {
  let component: ReportsGridComponent;
  let fixture: ComponentFixture<ReportsGridComponent>;
  let uploadsFacade: any;
  let uploadsService: any;
  let storeStub: any;

  const mockResultUploads = {
    pageNumber: 1,
    pageSize: 10,
    totalItems: 1,
    items: [
      {
        id: 2,
        fileName: 'test2.csv',
        uploadedAt: new Date(),
        status: 'Completed',
        reports: [
          { type: ReportTypes.Accuracy, downloadUrl: 'accuracy-url' },
          { type: ReportTypes.Comparison, downloadUrl: 'comparison-url' },
        ],
      },
    ],
  };

  beforeEach(async () => {
    uploadsFacade = {
      resultUploads$: of(mockResultUploads),
      loadResultUploads: jest.fn(),
      resetReloadResultUploads: jest.fn(),
      clearResultUploads: jest.fn(),
      cancelResultUpload: jest.fn(),
    };
    uploadsService = {
      downloadFile: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(false)),
    };

    await TestBed.configureTestingModule({
      declarations: [ReportsGridComponent],
      providers: [
        { provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacade },
        { provide: UploadsService, useValue: uploadsService },
        { provide: Store, useValue: storeStub },
      ],
      imports: [DxDataGridModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: jest.fn(),
        refresh: jest.fn(),
        deselectAll: jest.fn(),
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dataSource and emit totalResultCount', async () => {
    const emitSpy = jest.spyOn(component.totalResultCountChange, 'emit');
    component.ngOnInit();
    const result = await component.dataSource.load({ skip: 0, take: 10 });
    expect(uploadsFacade.loadResultUploads).toHaveBeenCalledWith(10, 1);
    expect(result).toEqual({
      data: mockResultUploads.items,
      totalCount: mockResultUploads.totalItems,
    });
    expect(component.totalResultCount).toBe(mockResultUploads.totalItems);
    expect(emitSpy).toHaveBeenCalledWith(mockResultUploads.totalItems);
  });

  it('should call downloadFile with accuracy report url on download()', () => {
    const event = {
      data: {
        reports: [
          { type: ReportTypes.Accuracy, downloadUrl: 'accuracy-url' },
          { type: ReportTypes.Comparison, downloadUrl: 'comparison-url' },
        ],
      },
    };
    component.download(event as any);
    expect(uploadsService.downloadFile).toHaveBeenCalledWith('accuracy-url');
  });

  it('should open confirmation popup and store id/name when cancel() is called', () => {
    const event = {
      data: { id: 1, fileName: 'test' },
    };
    expect(component.showConfirmationPopup).toBeFalsy();
    component.cancel(event as any);
    expect(component.showConfirmationPopup).toBe(true);
    expect(component.cancelResultId).toBe(1);
    expect(component.cancelResultName).toBe('test');
  });

  it('should call cancelResultUpload with stored id/name and hide popup when cancelFileProcessing() is called', () => {
    component.cancelResultId = 1;
    component.cancelResultName = 'test';
    component.showConfirmationPopup = true;
    component.cancelFileProcessing();
    expect(uploadsFacade.cancelResultUpload).toHaveBeenCalledWith(1, 'test');
    expect(component.showConfirmationPopup).toBe(false);
  });

  it('should handle reloadUploads=true and call all reload methods', () => {
    const clearResultUploadsSpy = jest.spyOn(uploadsFacade, 'clearResultUploads');
    const pageIndexSpy = jest.fn();
    const refreshSpy = jest.fn();
    const deselectAllSpy = jest.fn();
    const resetReloadResultUploadsSpy = jest.spyOn(uploadsFacade, 'resetReloadResultUploads');

    storeStub.select = jest.fn().mockReturnValue(of(true));

    fixture = TestBed.createComponent(ReportsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: pageIndexSpy,
        refresh: refreshSpy,
        deselectAll: deselectAllSpy,
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();

    component.ngOnInit();

    expect(clearResultUploadsSpy).toHaveBeenCalled();
    expect(pageIndexSpy).toHaveBeenCalledWith(0);
    expect(refreshSpy).toHaveBeenCalled();
    expect(deselectAllSpy).toHaveBeenCalled();
    expect(resetReloadResultUploadsSpy).toHaveBeenCalled();
  });

  it('should call updateDimensions after data is loaded and timeout completes', fakeAsync(() => {
    const updateDimensionsSpy = jest.spyOn(component.dataGrid.instance!, 'updateDimensions');

    component.ngOnInit();

    component.dataSource.load({ skip: 0, take: 10 });

    flushMicrotasks();

    tick();
    expect(updateDimensionsSpy).toHaveBeenCalled();
  }));
});
