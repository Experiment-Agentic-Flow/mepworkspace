import {ComponentFixture, fakeAsync, TestBed, tick} from '@angular/core/testing';
import { PriceFileProcessingListGridComponent } from './price-file-processing-list-grid.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { By } from '@angular/platform-browser';
import { ManageContractorsFacade } from "@hcworkspace/sxui/manage-contractors/data-access";
import { EMPTY, of } from "rxjs";
import { Paginated } from "@hcworkspace/sxui/orders/model";
import { MetricsResponseModel } from '@hcworkspace/sxui/manage-contractors/model';

describe('PriceFileProcessingListGridComponent', () => {
  let component: PriceFileProcessingListGridComponent;
  let fixture: ComponentFixture<PriceFileProcessingListGridComponent>;
  const priceFileProcessingFacadeStub = MockService(PriceFileProcessingFacade, {
    openPriceFileUploadPopUp: () => {},
    closePriceFileUploadPopUp: () => {},
  });
  const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
    getMetricsList$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceFileProcessingListGridComponent, MockComponent(MEPGridComponent)],
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } }},
        { provide: PriceFileProcessingFacade, useFactory: () => priceFileProcessingFacadeStub },
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the remote operations to false', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.remoteOperations).toBeFalsy();
    });

    it('should set the allow column resizing', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.allowColumnResizing).toBeTrue();
    });

    it('should set the allow column reordering', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.allowColumnReordering).toBeFalsy();
    });

    it('should set the row alternation to be enabled', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.rowAlternationEnabled).toBeFalsy();
    });

    it('should set the show borders', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.showBorders).toBeTrue();
    });

    it('should set the show column lines', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.showColumnLines).toBeTrue();
    });

    it('should set the allow updating to false', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('standard');
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('standard');
    });

    it('should set the sorting', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    });

    it('should set the paging', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.paging.enabled).toBeTrue();
    });

    it('should set the toolbar', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.toolbarOptions.visible).toBeTrue();
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toBeTrue();
    });

    it('should set the header filter', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.headerFilter.visible).toBeTrue();
      expect(component.gridOptions.headerFilter.texts.ok).toEqual(
        `${'en.priceFileProcessing.priceFileProcessingListGrid.apply'}`
      );
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual(`${'en.priceFileProcessing.priceFileProcessingListGrid.noData'}`);
    });

    it('should update the countPriceFile text with the number of items in the grid', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const mockEvent = <any>{
        component: {
          getDataSource() {
            return {
              items() {
                return [
                  { id: 1, name: 'Price 1' },
                  { id: 2, name: 'Price 2' },
                  { id: 3, name: 'Price 3' },
                ];
              },
            };
          },
        },
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      fixture.detectChanges();
      const countPriceFileElement = fixture.debugElement.query(By.css('.countPriceFile')).nativeElement;
      expect(countPriceFileElement.innerText).toEqual('3 Price File');
    });

    it('should clear the filter on the grid instance', () => {
      const dxGridSpy = jasmine.createSpyObj('dxDataGridComponent', ['setHost', 'clearFilter']);
      dxGridSpy.instance = {
        getDataSource() {
          return {
            store: () => ({
              load: () => Promise.resolve([]),
            }),
          };
        },
      };

      component.mepGrid = {
        dxGrid: {
          instance: dxGridSpy
        }
      } as any;

      component.ngAfterViewInit();
      expect(component.mepGrid?.dxGrid?.instance?.clearFilter).toHaveBeenCalled();
    });

  });

  describe('Grid loadPriceFileProcessingList', () => {
    let mockMetrics;
    let manageContractorsFacade;

    beforeEach(() => {
      mockMetrics = {
        "items": [{
          "fileName": "fileName",
          "priceFileId": "priceFileId",
          "priceColumnName": "priceColumnName",
          "distributorId": "distributorId",
          "dateProcessed": "2025-01-04T02:11:02Z",
          "status": "Completed",
          "totalErrors": 68,
          "totalItems": 100,
          "percentageErrors": 169,
          "hasPriceAlerts": false,
          "id": "id"
        }],
        "itemCount": 1,
        "totalPages": 1,
        "totalItems": 1,
        "pageNumber": 1,
        "pageSize": 100
      } as Paginated<MetricsResponseModel>;
      manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getMetricsList$ = of(mockMetrics);
    })

    it('should call loadPriceFileProcessingListByPageNumber on loadPriceFileProcessingList call only ones', fakeAsync(() => {
      spyOn(component, 'loadPriceFileProcessingListByPageNumber').and.returnValue(Promise.resolve({totalPages: 1, metrics: mockMetrics.items}));

      component.loadPriceFileProcessingList();
      tick(100)

      expect(component.loadPriceFileProcessingListByPageNumber).toHaveBeenCalled();
    }));

    it('should call loadPriceFileProcessingList and loadPriceFileProcessingListByPageNumber call multiple times based on totalPages value', fakeAsync(() => {
      spyOn(component, 'loadPriceFileProcessingListByPageNumber').and.returnValue(Promise.resolve({totalPages: 2, metrics: mockMetrics.items}));

      component.loadPriceFileProcessingList();
      tick(100)

      expect(component.loadPriceFileProcessingListByPageNumber).toHaveBeenCalledTimes(2);
    }));

    it('should call loadPriceFileProcessingList and empty array', fakeAsync(() => {
      manageContractorsFacade.getMetricsList$ = of(null);
      const loadMetricsSpy = spyOn(manageContractorsFacade, 'getMetrics')

      spyOn(component, 'loadPriceFileProcessingList').and.returnValue(Promise.resolve([]));

      component.loadPriceFileProcessingListByPageNumber();
      tick()

      expect(loadMetricsSpy).toHaveBeenCalled()
    }));
  });
});
