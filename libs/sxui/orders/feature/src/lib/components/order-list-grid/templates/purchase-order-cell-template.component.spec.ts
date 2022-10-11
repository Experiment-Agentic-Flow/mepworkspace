import { Router } from '@angular/router';
import { PurchaseOrderCellTemplateComponent } from './purchase-order-cell-template.component';
import { RouterTestingModule } from '@angular/router/testing';
import { DxTemplateModule } from 'devextreme-angular/core';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { waitForAsync } from '@angular/core/testing';
import { Component } from "@angular/core";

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
      id: '1',
      purchaseOrderNo: 'test'
    }
  ]

}


describe('PurchaseOrderCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, RouterTestingModule],
        declarations: [PurchaseOrderCellTemplateComponent, WrapperComponent]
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

  it('should navigate to orders page with orderId when clicking on PO', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const navigateSpyOn = spyOn(router, 'navigate');
    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const purchaseOrderNo = cellTemplate.querySelector('a') as HTMLAnchorElement;
    purchaseOrderNo.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { orderIds: ['1'] }
    });
  }));

})
