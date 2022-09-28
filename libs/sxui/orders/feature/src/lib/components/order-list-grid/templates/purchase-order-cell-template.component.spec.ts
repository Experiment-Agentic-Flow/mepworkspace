import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { PurchaseOrderCellTemplateComponent } from './purchase-order-cell-template.component';
import { RouterTestingModule } from '@angular/router/testing';
import { DxTemplateModule } from 'devextreme-angular/core';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { waitForAsync } from '@angular/core/testing';
import { Component } from "@angular/core";
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="purchaseOrderNo"
      caption="PO"
      cellTemplate="purchaseOrderTemplate"
    ></dxi-column>
    <mep-purchase-order-cell-template></mep-purchase-order-cell-template>
  </dx-data-grid>`,
})

class WrapperComponent{

  dataSource = [
    {
      id: 'id',
      purchaseOrderNo: 'test'
    }
  ]

}

const ordersFacadeStub = MockService(OrdersFacade, {
  order$: EMPTY,
  orders$: EMPTY,
  orderLines$: EMPTY,
  isLoadOrder$: EMPTY,
  orderIds$: EMPTY,
  ordersBreadcrumbs$: EMPTY,
  orderSelected: () => {},
  deleteOrder: () => {},
  isDeleteOrderSuccess$: EMPTY,
  isDeleteOrderFailure$: EMPTY
});

describe('PurchaseOrderCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, RouterTestingModule],
        declarations: [PurchaseOrderCellTemplateComponent, WrapperComponent],
        providers: [
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub}
        ]
      }).compileComponents()
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  })

  it('should display purchase order number value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.innerText).toBe('test');
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toBe('purchaseOrderNo');
  }))

  it('should display purchasOrderNo value from anchor tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    expect(projectElement.innerText.trim()).toEqual('test');
  }))

  it('should display orderId value from anchot tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    const routerLink = projectElement.getAttribute('href');
    expect(routerLink).toEqual('orders/id');
  }))

  // it('should set the orderId when setPurchaseOrderNumberId os called', () => {
  //   const fixture = TestBed.createComponent(PurchaseOrderCellTemplateComponent);
  //   const ordersFacade = TestBed.inject(OrdersFacade);
  //   const component = fixture.componentInstance;

  //   spyOn(ordersFacade, 'setOrderId');

  //   component.setPurchaseOrderNumberId('1');

  //   expect(ordersFacade.setOrderId).toHaveBeenCalledWith('1');
  // })

})
