import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { CompanySummary } from '@hcworkspace/admin-assist-portal/app';
import { StatusCellTemplateComponent } from './status-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="companyStatus"
      caption="Status"
      cellTemplate="statusTemplate"
    ></dxi-column>
    <mep-status-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-status-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      companyStatus: 'Active',
    } as CompanySummary,
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('StatusCellTemplate', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, StatusCellTemplateComponent]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for STATUS cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('companyStatus');
  }));

  [
    { status: 'Active', expectedBadgeColor: 'success' }, 
    { status: 'Inactive', expectedBadgeColor: 'high-contrast' }, 
    { status: 'Pending', expectedBadgeColor: 'secondary' }, 
    { status: 'Unknown', expectedBadgeColor: 'primary' }
  ].forEach(({status, expectedBadgeColor}) => {
    it(`should display the right badge color if the provided status is ${status}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;

      component.dataSource[0].companyStatus = status;
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
      const viewBranchConfig = cellTemplate.querySelector('modus-wc-badge[id="statusBadge"]') as any;

      expect(viewBranchConfig.color).toEqual(expectedBadgeColor);
    }));
  });
});