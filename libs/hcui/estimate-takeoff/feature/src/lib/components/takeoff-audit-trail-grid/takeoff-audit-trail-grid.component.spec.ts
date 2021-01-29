import DataSource from 'devextreme/data/data_source';
import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './takeoff-audit-trail-grid.component';

describe('TakeoffAuditTrailGridComponent', () => {
  let component: TakeoffAuditTrailGridComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailGridComponent>;

  const stateServiceStub = { contentViewType$: of(ContentViewType.NAMechanical) };

  const translocoServiceStub = {
    translate() {},
  };

  const routerStub = {
    navigate() {},
  };

  const gridConfig = {
    options: {
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      columns: [
        {
          dataField: 'catalogNumber',
        },
      ],
    },
  };

  const gridConfigFactoryStub = {
    getGridOptions() {
      return gridConfig.options;
    },
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffAuditTrailGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Router, useFactory: () => routerStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set specific configuration to the grid', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.onContentReady).toBeDefined();
    expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    expect(mepGrid.gridOptions.onEditorPreparing).toBeDefined();
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('estimateTakeoff.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('estimateTakeoff.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('estimateTakeoff.grid.noDataText2').and.returnValue('noDataText2');
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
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
      translateSpy.withArgs('estimateTakeoff.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('estimateTakeoff.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('estimateTakeoff.grid.noDataText2').and.returnValue('noDataText2');

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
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
          },
        },
      };

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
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
      translateSpy.withArgs('estimateTakeoff.grid.noDataText1').and.returnValue('noDataText1');
      translateSpy.withArgs('estimateTakeoff.grid.noDataTextNavigateLink').and.returnValue('noDataTextNavigateLink');
      translateSpy.withArgs('estimateTakeoff.grid.noDataText2').and.returnValue('noDataText2');
      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);

      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = <any>{
        instance: {
          element() {
            return grid;
          },
        },
      };

      window.dispatchEvent(new Event('resize'));
      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText1 noDataTextNavigateLink noDataText2');
    }));
  });

  it('should show the corect numers of rows based on datasource', async () => {
    const pricedItemsSource = new BehaviorSubject<any>([]);

    const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    const component = fixture.componentInstance;

    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [<any>{ sizes: '1', quantity: 10 }, <any>{ sizes: '1', quantity: 20 }, <any>{ sizes: '2', quantity: 10 }],
      },
    });
    fixture.detectChanges();
    expect(await component.gridOptions.dataSource.store().totalCount()).toEqual(3);
  });

  describe('Datasource Updating', () => {
    const pricedItems = [
      <any>{ id: '1', sizes: '1', quantity: 10, discountMultiplier: 1, netPrice: 10, labor: 2 },
      <any>{ id: '2', sizes: '1', quantity: 20, discountMultiplier: 1, netPrice: 10, labor: 2 },
      <any>{ id: '3', sizes: '2', quantity: 10, discountMultiplier: 1, netPrice: 10, labor: 2 },
      <any>{ id: '4', sizes: '2', quantity: 20, discountMultiplier: 1, netPrice: 10, labor: 2 },
      <any>{ id: '5', sizes: '3', quantity: 10, discountMultiplier: 1, netPrice: 10, labor: 2 },
      <any>{ id: '6', sizes: '2', quantity: 20, discountMultiplier: 1, netPrice: 10, labor: 2 },
    ];
  });

  describe('onEditorPreparing', () => {
    it('should cancel discount multiplier edit when price is zero', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = {
        dataField: 'discountMultiplier',
        row: { data: { price: 0 } },
        component: { cancelEditData() {} },
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).toHaveBeenCalled();
    });

    it('should not cancel discount multiplier edit when price is greater than zero', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = {
        dataField: 'discountMultiplier',
        row: { data: { price: 1 } },
        component: { cancelEditData() {} },
      };
      spyOn(editingEvent.component, 'cancelEditData');

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.component.cancelEditData).not.toHaveBeenCalled();
    });
  });
});
