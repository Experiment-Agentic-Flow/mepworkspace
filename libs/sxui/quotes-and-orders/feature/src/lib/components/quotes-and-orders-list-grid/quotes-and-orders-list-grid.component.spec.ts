import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotesAndOrdersListGridComponent } from './quotes-and-orders-list-grid.component';
import { Router } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';

describe('QuotesAndOrdersListGridComponent', () => {
  let component: QuotesAndOrdersListGridComponent;
  let fixture: ComponentFixture<QuotesAndOrdersListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QuotesAndOrdersListGridComponent, MockComponent(MEPGridComponent) ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it(`should redirect to quotes and orders details page: `, () => {
    const event = {
      data:{
      contractor:"Trade Service Distributor-1",
      distributorBranch: "Distributor Branch 1",
      lineCount: "20",
      needByDate: "2020-04-30T02:15:12.356Z",
      requestId:  "SX 761",
      requestType : "Order",
      shipTo : "15092 Avenue",
      status : "Approved",
      submittedBy : "Melisa Glundberg",
      submittedOn : "2020-05-30T02:15:12.356Z",
      totalCost  : "$3463.75",
    }
  }
    const transloco = TestBed.inject(TranslocoService);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    component.onRowDoubleClick(event);

    const breadCrumbs = [
      {
        id:'quotesAndOrdersLink',
        name: transloco.translate(`quotesAndOrders.quotesAndOrdersListGrid.quotes&Orders`),
        path: '/quotesAndOrders',
      },
      {
        id: 'orderOrQuoteId',
        name: `${event.data.requestType} ${event.data.requestId}`,
        path: '',
      },
    ]
    expect(router.navigate).toHaveBeenCalledWith(['/quotesAndOrders/details'], {
      state: {
        breadCrumbs: breadCrumbs,
        data:event.data
      },
    });
  });

  it('should set the correct values in localStorage', () => {
    const router = TestBed.inject(Router);
    const translocoService = TestBed.inject(TranslocoService);
    fixture.detectChanges();

    const event = {
      data: {
        requestId: 123,
        requestType: 'Quote',
      },
    };

    spyOn(localStorage, 'setItem');
    spyOn(router, 'navigate');
    spyOn(translocoService, 'translate').and.returnValue('Quotes & Orders');

    component.onRowDoubleClick(event);

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'breadCrumbs',
      JSON.stringify([
        {
          id: 'quotesAndOrdersLink',
          name: 'Quotes & Orders',
          path: '/quotesAndOrders',
        },
        {
          id: 'orderOrQuoteId',
          name: 'Quote 123',
          path: '',
        },
      ])
    );

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'orderOrQuoteDetails',
      JSON.stringify({
        requestId: 123,
        requestType: 'Quote',
      })
    );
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
        `${'quotesAndOrders.quotesAndOrdersListGrid.apply'}`
      );
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual(`${'quotesAndOrders.quotesAndOrdersListGrid.noData'}`);
    });

    it('should update the countOrders text with the number of items in the grid', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const mockEvent = <any>{
        component: {
          getDataSource() {
            return {
              items() {
                return [
                  { id: 1, name: 'Order 1' },
                  { id: 2, name: 'Order 2' },
                  { id: 3, name: 'Order 3' },
                ];
              },
            };
          },
        },
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      fixture.detectChanges();
      const countOrdersElement = fixture.debugElement.query(By.css('.countOrders')).nativeElement;
      expect(countOrdersElement.innerText).toEqual('3 Orders');
    });
  });
});
