import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { CompanySummary, User } from '@hcworkspace/admin-assist-portal/app';
import { UserNameCellTemplateComponent } from './user-name-cell-template.component';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'fullName' })
class MockFullNamePipe implements PipeTransform {
  transform(): string {
    return 'Fake Full Name';
  }
}

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="users"
      caption="User"
      cellTemplate="userNameTemplate"
    ></dxi-data-grid-column>
    <mep-user-name-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-user-name-cell-template>
  </dx-data-grid>`,
  standalone: false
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
          lastName: 'Dancu'
        }
      ] as User[]
    } as CompanySummary,
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('UserNameCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, MockFullNamePipe],
        declarations: [WrapperComponent, UserNameCellTemplateComponent],
        schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for USER NAME cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('users');
  }));

  it('should display full name correctly', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const userNameSpan = fixture.debugElement.nativeElement.querySelector('#userName0') as HTMLSpanElement;

    expect(userNameSpan).toBeTruthy();
    expect(userNameSpan.textContent).toEqual('Fake Full Name');
  }));
  
  it('should handle no users gracefully', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;  
    component.dataSource[0].users = [];

    fixture.detectChanges();
    tick(100);  
    
    const userNameSpan = fixture.debugElement.nativeElement.querySelector('#userName0') as HTMLSpanElement;
    expect(userNameSpan).toBeNull();
  }));
    
  it('should not display dropdown when only one user is present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const dropdownMenu = fixture.debugElement.nativeElement.querySelector('modus-wc-dropdown-menu') as HTMLElement;
    expect(dropdownMenu).toBeNull();
  }));
  
  it('should display dropdown when multiple users are present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].users.push(
      {
        tsoUserId: 2,
        userStatus: 'Active',
        emailAddress: 'test@gmail.com',
        firstName: 'Test',
        lastName: 'User'
      }
    );

    fixture.detectChanges();
    tick(100);

    const dropdownMenu = fixture.debugElement.nativeElement.querySelector('modus-wc-dropdown-menu') as HTMLElement;
    expect(dropdownMenu).toBeTruthy();
  }));
});