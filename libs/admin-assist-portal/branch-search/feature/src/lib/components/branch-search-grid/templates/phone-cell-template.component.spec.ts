import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { Phone } from '@hcworkspace/admin-assist-portal/app';
import { PhoneCellTemplateComponent } from './phone-cell-template.component';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'phoneNumberFormat' })
class MockPhoneNumberFormatPipe implements PipeTransform {
  transform(): string {
    return 'Fake Phone Number';
  }
}

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="phones" caption="Phone" cellTemplate="phoneTemplate"></dxi-data-grid-column>
    <mep-phone-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-phone-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      phones: [
        {
          phoneType: 'Mobile',
          countryCode: '+1',
          areaCode: '123',
          extension: '101',
          phoneNumber: '4567890',
        },
      ] as Phone[],
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('PhoneCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, MockPhoneNumberFormatPipe],
      declarations: [WrapperComponent, PhoneCellTemplateComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for PHONE cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('phones');
  }));

  it('should display phone number correctly', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const phoneSpan = fixture.debugElement.nativeElement.querySelector('#phone0') as HTMLSpanElement;

    expect(phoneSpan).toBeTruthy();
    expect(phoneSpan.textContent).toEqual('Fake Phone Number');
  }));

  it('should handle no phones gracefully', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    component.dataSource[0].phones = [];

    fixture.detectChanges();
    tick(100);

    const phoneSpan = fixture.debugElement.nativeElement.querySelector('#phone0') as HTMLSpanElement;
    expect(phoneSpan).toBeNull();
  }));

  it('should not display dropdown when only one phone is present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const dropdownMenu = fixture.debugElement.nativeElement.querySelector('modus-wc-dropdown-menu') as HTMLElement;
    expect(dropdownMenu).toBeNull();
  }));

  it('should display dropdown when multiple phones are present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].phones.push({
      phoneType: 'Mobile',
      countryCode: '+1',
      areaCode: '123',
      extension: '102',
      phoneNumber: '4567891',
    });

    fixture.detectChanges();
    tick(100);

    const dropdownMenu = fixture.debugElement.nativeElement.querySelector('modus-wc-dropdown-menu') as HTMLElement;
    expect(dropdownMenu).toBeTruthy();
  }));
});
