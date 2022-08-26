import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { of } from 'rxjs';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { MockService, MockComponent } from 'ng-mocks';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';

import { OrderListGridComponent } from './order-list-grid.component';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';

describe('OrderListGridComponent', () => {
  let component: OrderListGridComponent;
  let fixture: ComponentFixture<OrderListGridComponent>;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = () => ({
        height: '500px',
        editing: {},
        columns: [{}] as any,
        dataSource: [],
      });

      const gridConfigFactoryStub = MockService(OrderListGridConfig, {
        getGridOptions: () => mockGridOptions()
      });

      const gridColumnDefinitionStub = MockService(OrderListGridColumnDefinition, {
        po: {
          dataField: 'po'
        },
        supplier: {
          dataField: 'supplier'
        },
        projectName: {
          dataField: 'projectName'
        },
        bomName: {
          dataField: 'bomName'
        },
        needByDate: {
          dataField: 'needByDate'
        },
        lastModified: {
          dataField: 'lastModified'
        },
        totalOrderAmount: {
          dataField: 'totalOrderAmount'
        },
        totalOfItems: {
          dataField: 'totalOfItems'
        },
        status: {
          dataField: 'status'
        }
      });

      const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
        isTranslationLoaded$: of(true),
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [OrderListGridComponent, MockComponent(MEPGridComponent)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: OrderListGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
          { provide: OrderListGridConfig, useFactory: () => gridConfigFactoryStub },
          { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub }
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(OrderListGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('100%');
    });

    it('should set the width to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('orders.orderListGrid.noData').and.returnValue('noData');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(OrderListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noData');
    }));

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(OrderListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toEqual('');
    });
  });
});
