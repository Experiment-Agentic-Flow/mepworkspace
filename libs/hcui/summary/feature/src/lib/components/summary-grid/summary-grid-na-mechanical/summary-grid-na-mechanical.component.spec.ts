import { async, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { SummaryGridNaMechanicalComponent } from './summary-grid-na-mechanical.component';
import { SummaryGridNaMechanicalConfig } from './config/summary-grid-na-mechanical.config';

describe('SummaryGridNaMechanicalComponent', () => {
  const summaryFacadeStub = {
    pricedItems$: of([]),
    vendors$: of([])
  };

  const translocoServiceStub = {
    translate() {}
  };

  const routerStub = {
    navigate() {}
  };

  const gridConfig = {
    options: {
      editing: {
        allowUpdating: undefined
      },
      scrolling: {
        showScrollbar: undefined
      },
      onContentReady: undefined,
      currencySymbol: undefined,
      columns: [
        {
          dataField: 'vendor',
          lookup: undefined
        }
      ]
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryGridNaMechanicalComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: SummaryGridNaMechanicalConfig, useFactory: () => gridConfig },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Router, useFactory: () => routerStub }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should provide NA Mechanical grid configuration to the grid', () => {
    const configService = TestBed.inject(SummaryGridNaMechanicalConfig);
    configService.options.currencySymbol = '$m';

    const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions.currencySymbol).toEqual('$m');
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    expect(mepGrid.gridOptions.onContentReady).toBeDefined();
  });

  describe('NA Mechanical grid configuration OnContentReady', () => {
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

      const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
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

      const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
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

      const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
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

      const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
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

  it('should rolled up times which has same fittingId, size', async () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = of([
      <any>{ fittingId: 1, size: '1', quantity: 10 },
      <any>{ fittingId: 1, size: '1', quantity: 20 },
      <any>{ fittingId: 1, size: '2', quantity: 10 },
      <any>{ fittingId: 1, size: '2', quantity: 20 },
      <any>{ fittingId: 1, size: '3', quantity: 10 },
      <any>{ fittingId: 2, size: '2', quantity: 20 }
    ]);

    const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(await mepGrid.gridOptions.dataSource.store().totalCount()).toEqual(4);
  });

  it('should stop the streaming if component is destroyed', async () => {
    const pricedItemsSource = new BehaviorSubject<any>([]);
    const vendorsSource = new BehaviorSubject<Array<Vendor>>([]);
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = pricedItemsSource.asObservable();
    summaryFacade.vendors$ = vendorsSource.asObservable();

    const fixture = TestBed.createComponent(SummaryGridNaMechanicalComponent);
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
});
