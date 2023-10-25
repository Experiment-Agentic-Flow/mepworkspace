import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotesAndOrdersListGridComponent } from './quotes-and-orders-list-grid.component';
import { Router } from '@angular/router';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';

describe('QuotesAndOrdersListGridComponent', () => {
  let component: QuotesAndOrdersListGridComponent;
  let fixture: ComponentFixture<QuotesAndOrdersListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QuotesAndOrdersListGridComponent, MockComponent(MEPGridComponent) ],
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
    const fixture = TestBed.createComponent(QuotesAndOrdersListGridComponent);
    const component = fixture.componentInstance;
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
        `${'en.quotesAndOrders.quotesAndOrdersListGrid.apply'}`
      );
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual(`${'en.quotesAndOrders.quotesAndOrdersListGrid.noData'}`);
    });
  });


});
