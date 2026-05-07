import { Component, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPCellNotificationOptions, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { SupplierPriceCellTemplateComponent } from './supplier-price-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="supplierPrice"
      caption="Supplier Price"
      cellTemplate="supplierPriceCellTemplate"
    ></dxi-data-grid-column>
    <mep-supplier-price-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-supplier-price-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      supplierPrice: 1.35,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

let notificationOption: MEPCellNotificationOptions;

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
  standalone: false
})
export class MEPCellNotificationDirective {
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOption = value;
  }
}

describe('SupplierPriceCellTemplate', () => {
  beforeEach(
    waitForAsync(() => {
      notificationOption = undefined;
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, SupplierPriceCellTemplateComponent, MEPCellNotificationDirective],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for notication cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('supplierPrice');
  }));

  it('should show tooltip for notifcation cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.title).toEqual('1.35');
  }));
});
