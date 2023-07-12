import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import {
  MEPCellNotificationOptions,
  MEPExtensionMethods,
  redCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { SupplierPriceCellTemplateComponent } from './supplier-price-cell-template.component';

let notificationOptions: MEPCellNotificationOptions;

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="supplierPrice"
      caption="Supplier Price"
      cellTemplate="supplierPriceCellTemplate"
    ></dxi-column>
    <mep-sxui-supplier-price-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-sxui-supplier-price-cell-template>
  </dx-data-grid> `,
})
class WrapperComponent {
  dataSource = [
    {
      responsePricing: {
        uomQuantity: 1,
        unitPrice: 10,
        quantity: 200
      }
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied = false;
}

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
})
export class MEPCellNotificationDirective {
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOptions = value;
  }
}

describe('SupplierPriceCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(
    waitForAsync(() => {
      notificationOptions = undefined;
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, SupplierPriceCellTemplateComponent, MEPCellNotificationDirective],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the appropiate notification options', fakeAsync(() => {
    const fixtureWrapper = TestBed.createComponent(WrapperComponent);
    fixtureWrapper.componentInstance.extensionMethods = {
      showCellNotification: () => redCellNotificationOptions,
    };
    fixtureWrapper.detectChanges();
    tick(100);

    expect(notificationOptions).toEqual(redCellNotificationOptions);
  }));

  it('should calculate the value of supplier price and display that value on cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const supplierPriceElement = cellTemplate.querySelector('a') as HTMLAnchorElement;

    expect(supplierPriceElement.innerText.trim()).toEqual('$2,000.00');
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('supplierPrice');
  }));

  it('should display on cell the 0 value when uomQuantity is 0', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].responsePricing.uomQuantity = 0;
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const supplierPriceElement = cellTemplate.querySelector('a') as HTMLAnchorElement;

    expect(supplierPriceElement.innerText.trim()).toEqual('$0.00');
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('supplierPrice');
  }));
});
