import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';

import { OrderItemsComponent } from './order-items.component';

describe('OrderItemsComponent', () => {
  let component: OrderItemsComponent;
  let fixture: ComponentFixture<OrderItemsComponent>;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = () => {
        return {
          height: '500px',
          width: '100%',
          editing: {},
          columns: [<any>{}],
        };
      };

      const gridConfigFactoryStub = MockService(OrderItemsGridConfig, {
        getGridOptions: () => mockGridOptions(),
      });

      const gridColumndefinitionsStub = MockService(OrderItemsGridColumnDefinitions, {
        id: {
          dataField: 'id',
        },
        itemDescription: {
          dataField: 'itemDescription',
        },
        price: {
          dataField: 'price',
        },
        quantity: {
          dataField: 'quantity',
        },
        size: {
          dataField: 'size',
        },
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [OrderItemsComponent, MockComponent(MEPGridComponent)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: OrderItemsGridColumnDefinitions, useFactory: () => gridColumndefinitionsStub },
          { provide: OrderItemsGridConfig, useFactory: () => gridConfigFactoryStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 500px', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('500px');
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
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
    });

    it('should show warning notification if order item quantity value is zero', () => {
      const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
      columnDefinition.quantity.dataField = 'quantity';

      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.quantity.dataField}`]: 0 },
        column: { dataField: columnDefinition.quantity.dataField },
      });

      expect(result.visible).toEqual(true);
    });

    it('should hide warning notification if order item quantity value is greater than zero', () => {
      const columnDefinition = TestBed.inject(OrderItemsGridColumnDefinitions);
      columnDefinition.quantity.dataField = 'quantity';

      const fixture = TestBed.createComponent(OrderItemsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const result = mepGrid.gridOptions.extensionMethods.showCellNotification({
        data: { [`${columnDefinition.quantity.dataField}`]: 1 },
        column: { dataField: columnDefinition.quantity.dataField },
      });

      expect(result.visible).toEqual(false);
    });
  });
});
