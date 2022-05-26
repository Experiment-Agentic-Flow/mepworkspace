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
          editing: {},
          columns: [<any>{}],
        };
      };

      const gridConfigFactoryStub = MockService(OrderItemsGridConfig, {
        getGridOptions: () => mockGridOptions(),
      });

      const gridColumndefinitionsStub = MockService(OrderItemsGridColumnDefinitions, {
        orderItemId: {
          dataField: 'orderItemId',
        },
        orderItemDescription: {
          dataField: 'orderItemDescription',
        },
        orderItemPrice: {
          dataField: 'orderItemPrice',
        },
        orderItemQty: {
          dataField: 'orderItemQty',
        },
        orderItemSize: {
          dataField: 'orderItemSize',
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

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });
  });
});
