import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { CivicAddress, CompanySummary } from '@hcworkspace/admin-assist-portal/app';
import { AddressCellTemplateComponent } from './address-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="addresses"
      caption="Address"
      cellTemplate="addressTemplate"
    ></dxi-column>
    <mep-address-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-address-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      billingAddress: { 
        address1: '123 Main St',
        address2: 'Suite 100',
        city: 'Anytown',
        stateProvince: 'CA',
        postalCode: '12345',
        country: 'USA'
      } as CivicAddress,
      shippingAddress: { 
        address1: '456 Elm St',
        address2: 'Apt 2B',
        city: 'New York',
        stateProvince: 'NY',
        postalCode: '145216',
        country: 'USA'
      } as CivicAddress,
    } as CompanySummary,
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('AddressCellTemplate', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, AddressCellTemplateComponent]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for ADDRESS cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('addresses');
  }));

  it('should display the billing address', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].shippingAddress = null;
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const viewBranchConfig = cellTemplate.querySelector('span[id="address"]') as HTMLSpanElement;
    
    expect(viewBranchConfig.textContent).toContain('123 Main St, Suite 100, Anytown, CA 12345, USA');
  }));

  it('should display the shipping address if billing address is not available', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].billingAddress = null;
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const viewBranchConfig = cellTemplate.querySelector('span[id="address"]') as HTMLSpanElement;
    
    expect(viewBranchConfig.textContent).toContain('456 Elm St, Apt 2B, New York, NY 145216, USA');
  }));

  it('should display an empty string if neither address is available', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;  

    component.dataSource[0].billingAddress = null;
    component.dataSource[0].shippingAddress = null;
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const viewBranchConfig = cellTemplate.querySelector('span[id="address"]') as HTMLSpanElement;
    expect(viewBranchConfig.textContent).toBe('No billing or shipping address found');
  }));
});