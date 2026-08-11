import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { User } from '@hcworkspace/admin-assist-portal/app';
import { EmailAddressCellTemplateComponent } from './email-address-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="users" caption="Email" cellTemplate="emailAddressTemplate"></dxi-data-grid-column>
    <mep-email-address-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-email-address-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      users: [
        {
          tsoUserId: 1,
          userStatus: 'Active',
          emailAddress: 'vlad_dancu@trimble.com',
          firstName: 'Vlad',
          lastName: 'Dancu',
        },
      ] as User[],
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('EmailAddressCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, EmailAddressCellTemplateComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for EMAIL cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('users');
  }));

  it('should display email address correctly', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const emailSpan = fixture.debugElement.nativeElement.querySelector('#emailAddress0') as HTMLSpanElement;

    expect(emailSpan).toBeTruthy();
    expect(emailSpan.textContent).toEqual('vlad_dancu@trimble.com');
  }));

  it('should handle no email addresses gracefully', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    component.dataSource[0].users = [];

    fixture.detectChanges();
    tick(100);

    const emailSpan = fixture.debugElement.nativeElement.querySelector('#emailAddress0') as HTMLSpanElement;
    expect(emailSpan).toBeNull();
  }));

  it('should not display dropdown when only one email address is present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const dropdownMenu = fixture.debugElement.nativeElement.querySelector('modus-wc-dropdown-menu') as HTMLElement;
    expect(dropdownMenu).toBeNull();
  }));

  it('should display dropdown when multiple email addresses are present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].users.push({
      tsoUserId: 2,
      userStatus: 'Active',
      emailAddress: 'test@gmail.com',
      firstName: 'Test',
      lastName: 'User',
    });

    fixture.detectChanges();
    tick(100);

    const dropdownMenu = fixture.debugElement.nativeElement.querySelector('modus-wc-dropdown-menu') as HTMLElement;
    expect(dropdownMenu).toBeTruthy();
  }));
});
