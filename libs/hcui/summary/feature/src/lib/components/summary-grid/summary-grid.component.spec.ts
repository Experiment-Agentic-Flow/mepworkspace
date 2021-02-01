import { async, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import { SummaryGridComponent } from './summary-grid.component';

describe('SummaryGridComponent', () => {
  const stateServiceStub = { contentViewType$: of(ContentViewType.NAMechanical) };

  const summaryFacadeStub = {
    pricedItems$: of([]),
    vendors$: of(undefined),
    updatePricedItemDiscountMultiplier() { },
    updatePricedItemNetPrice() { },
    updatePricedItemLaborHours() { },
    updatePricedItemVendor() { },
    saveSummary() { }
  };

  const translocoServiceStub = {
    translate() { }
  };

  const routerStub = {
    navigate() { }
  };

  const gridConfig = {
    options: {
      editing: {
        mode: undefined
      },
      scrolling: {
        showScrollbar: undefined
      },
      sorting: {
        mode: 'none'
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      columns: [
        {
          dataField: 'vendor',
          lookup: undefined
        }
      ]
    }
  };

  const gridConfigFactoryStub = {
    getGridOptions() {
      return gridConfig.options;
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SummaryGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Router, useFactory: () => routerStub }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set specific configuration to the grid', () => {
    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    expect(mepGrid.gridOptions.onContentReady).toBeDefined();
    expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    expect(mepGrid.gridOptions.onEditorPreparing).toBeDefined();
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2').and.returnValue('noDataText2');
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          }
        }
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));

    it('should navigate to takeoff when click link from no data text', fakeAsync(() => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2').and.returnValue('noDataText2');

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          }
        }
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      tick(100);

      noDataSpan.getElementsByTagName('a')[0].click();

      expect(router.navigate).toHaveBeenCalledWith(['/takeoff']);
    }));

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          }
        }
      };

      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toEqual('');
    });
  });

  describe('Window Resize', () => {
    it('should prepare no data text on window resize', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('newSummary.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('newSummary.grid.noDataText2').and.returnValue('noDataText2');
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          }
        }
      };

      window.dispatchEvent(new Event('resize'));
      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));
  });

  it('should stop the streaming if component is destroyed', async () => {
    const pricedItemsSource = new BehaviorSubject<any>([]);
    const vendorsSource = new BehaviorSubject<Array<Vendor>>(undefined);
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = pricedItemsSource.asObservable();
    summaryFacade.vendors$ = vendorsSource.asObservable();

    const fixture = TestBed.createComponent(SummaryGridComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    pricedItemsSource.next([
      <any>{ fittingId: 1, size: '1', quantity: 10 },
      <any>{ fittingId: 1, size: '1', quantity: 20 },
      <any>{ fittingId: 1, size: '2', quantity: 10 }
    ]);
    vendorsSource.next([{ vendor: 'vendor1' }, { vendor: 'vendor2' }]);

    expect(await mepGrid.gridOptions.dataSource.store().totalCount()).toEqual(2);
    expect(mepGrid.gridOptions.columns[0].lookup.dataSource.length).toEqual(2);

    fixture.destroy();

    pricedItemsSource.next([
      <any>{ fittingId: 1, size: '1', quantity: 10 },
      <any>{ fittingId: 1, size: '1', quantity: 20 },
      <any>{ fittingId: 1, size: '2', quantity: 10 },
      <any>{ fittingId: 1, size: '2', quantity: 20 },
      <any>{ fittingId: 1, size: '3', quantity: 10 },
      <any>{ fittingId: 2, size: '2', quantity: 20 }
    ]);
    vendorsSource.next([{ vendor: 'vendor1' }, { vendor: 'vendor2' }, { vendor: 'vendor3' }]);
    expect(await mepGrid.gridOptions.dataSource.store().totalCount()).toEqual(2);
    expect(mepGrid.gridOptions.columns[0].lookup.dataSource.length).toEqual(2);
  });

  it('should create a custom vendor', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.vendors$ = of([{ vendor: 'vendor1' }, { vendor: 'vendor2' }]);

    const fixture = TestBed.createComponent(SummaryGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const editorOptions: any = component.gridOptions.columns[0].editorOptions;
    const vendor = editorOptions.onCustomItemCreating({ text: 'vendor3' });

    expect(vendor).toEqual({ vendor: 'vendor3' });
  });

  describe('Datasource Updating', () => {
    const pricedItems = [
      <any>{ id: '1', fittingId: 1, size: '1', quantity: 10, discountMultiplier: 1, netPrice: 10, laborHours: 2 },
      <any>{ id: '2', fittingId: 1, size: '1', quantity: 20, discountMultiplier: 1, netPrice: 10, laborHours: 2 },
      <any>{ id: '3', fittingId: 1, size: '2', quantity: 10, discountMultiplier: 1, netPrice: 10, laborHours: 2 },
      <any>{ id: '4', fittingId: 1, size: '2', quantity: 20, discountMultiplier: 1, netPrice: 10, laborHours: 2 },
      <any>{ id: '5', fittingId: 1, size: '3', quantity: 10, discountMultiplier: 1, netPrice: 10, laborHours: 2 },
      <any>{ id: '6', fittingId: 2, size: '2', quantity: 20, discountMultiplier: 1, netPrice: 10, laborHours: 2 }
    ];

    it('should update the discount multipier', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(pricedItems);
      spyOn(summaryFacade, 'updatePricedItemDiscountMultiplier');
      spyOn(summaryFacade, 'saveSummary');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await component.gridOptions.dataSource.store().update('1,2', { discountMultiplier: 2 });
      expect(summaryFacade.updatePricedItemDiscountMultiplier).toHaveBeenCalledWith(['1', '2'], 2);
      expect(summaryFacade.saveSummary).toHaveBeenCalled();
    });

    it('should update the netprice', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(pricedItems);
      spyOn(summaryFacade, 'updatePricedItemNetPrice');
      spyOn(summaryFacade, 'saveSummary');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await component.gridOptions.dataSource.store().update('3,4', { netPrice: 2.45 });
      expect(summaryFacade.updatePricedItemNetPrice).toHaveBeenCalledWith(['3', '4'], 2.45);
      expect(summaryFacade.saveSummary).toHaveBeenCalled();
    });

    it('should update the laborHours', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(pricedItems);
      spyOn(summaryFacade, 'updatePricedItemLaborHours');
      spyOn(summaryFacade, 'saveSummary');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await component.gridOptions.dataSource.store().update('5', { laborHours: 3.123 });
      expect(summaryFacade.updatePricedItemLaborHours).toHaveBeenCalledWith(['5'], 3.123);
      expect(summaryFacade.saveSummary).toHaveBeenCalled();
    });

    it('should update the vendor', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(pricedItems);
      spyOn(summaryFacade, 'updatePricedItemVendor');
      spyOn(summaryFacade, 'saveSummary');

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await component.gridOptions.dataSource.store().update('6', { vendor: 'vendor 1' });
      expect(summaryFacade.updatePricedItemVendor).toHaveBeenCalledWith(['6'], 'vendor 1');
      expect(summaryFacade.saveSummary).toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    it('should cancel discount multiplier edit when price is zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = {
        dataField: 'discountMultiplier',
        row: { data: { price: 0 } },
        component: { cancelEditData() { } }
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when price is greater than zero', () => {
      const fixture = TestBed.createComponent(SummaryGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = {
        dataField: 'discountMultiplier',
        row: { data: { price: 1 } },
        component: { cancelEditData() { } }
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });
  });

  describe('Rolled up items', () => {
    it('should rolled up times which has same fittingId, size', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([
        <any>{ fittingId: 1, catalogueNumber: 1, size: '1', quantity: 10 },
        <any>{ fittingId: 1, catalogueNumber: 1, size: '1', quantity: 20 },
        <any>{ fittingId: 1, catalogueNumber: 1, size: '2', quantity: 10 },
        <any>{ fittingId: 1, catalogueNumber: 1, size: '2', quantity: 20 },
        <any>{ fittingId: 1, catalogueNumber: 1, size: '3', quantity: 10 },
        <any>{ fittingId: 2, catalogueNumber: 2, size: '2', quantity: 20 }
      ]);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setGroupByColumns = undefined;

      const expected = [
        { catalogueNumber: 1, size: '1', quantity: 30 },
        { catalogueNumber: 1, size: '2', quantity: 30 },
        { catalogueNumber: 1, size: '3', quantity: 10 },
        { catalogueNumber: 2, size: '2', quantity: 20 }
      ];

      const dataSource = await component.gridOptions.dataSource.store().load();
      expect(dataSource.length).toEqual(expected.length);
      expected.forEach((result, index) => {
        console.log(dataSource[index]);
        Object.keys(result).forEach(key => {
          expect(dataSource[index][key]).toEqual(result[key]);
        });
      });
    });

    it('should rolled up times based on grouping, fittingId, size', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([
        <any>{ fittingId: 1, system: 'system 1', catalogueNumber: 1, size: '1', quantity: 10 },
        <any>{ fittingId: 1, system: 'system 1', catalogueNumber: 1, size: '1', quantity: 20 },
        <any>{ fittingId: 1, system: 'system 2', catalogueNumber: 1, size: '2', quantity: 10 },
        <any>{ fittingId: 1, system: 'system 1', catalogueNumber: 1, size: '2', quantity: 20 },
        <any>{ fittingId: 1, system: 'system 3', catalogueNumber: 1, size: '3', quantity: 10 },
        <any>{ fittingId: 2, system: 'system 3', catalogueNumber: 2, size: '2', quantity: 20 }
      ]);

      const fixture = TestBed.createComponent(SummaryGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.setGroupByColumns = ['system'];

      const expected = [
        { system: 'system 1', catalogueNumber: 1, size: '1', quantity: 30 },
        { system: 'system 2', catalogueNumber: 1, size: '2', quantity: 10 },
        { system: 'system 1', catalogueNumber: 1, size: '2', quantity: 20 },
        { system: 'system 3', catalogueNumber: 1, size: '3', quantity: 10 },
        { system: 'system 3', catalogueNumber: 2, size: '2', quantity: 20 }
      ];

      const dataSource = await component.gridOptions.dataSource.store().load();
      expect(dataSource.length).toEqual(expected.length);
      expected.forEach((result, index) => {
        console.log(dataSource[index]);
        Object.keys(result).forEach(key => {
          expect(dataSource[index][key]).toEqual(result[key]);
        });
      });
    });
  });
});
