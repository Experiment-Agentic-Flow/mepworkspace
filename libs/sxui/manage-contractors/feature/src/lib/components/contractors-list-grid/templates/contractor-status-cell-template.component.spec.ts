import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ContractorStatusCellTemplateComponent } from './contractor-status-cell-template.component';
import { MockRender, ngMocks } from 'ng-mocks';
import { ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  template: `
    <dx-data-grid id="gridContainer" [dataSource]="dataSource">
      <dxi-column dataField="status" caption="status" cellTemplate="statusTemplate"></dxi-column>
      <mep-contractor-status-cell-template></mep-contractor-status-cell-template>
    </dx-data-grid>
  `,
})
class WrapperComponent {
  statusList = ContractorStatusEnum;
  dataSource = [
    {
      status: 'Pending',
    },
  ];
}

describe('ContractorStatusCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ContractorStatusCellTemplateComponent, WrapperComponent],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display status template', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('status');
  }));

  it('binds inputs', () => {
    const targetComponent = MockRender(WrapperComponent).point.componentInstance;

    const ngSelectEl = ngMocks.find('ng-select');

    expect(ngMocks.input(ngSelectEl, 'items')).toBe(targetComponent.statusList);
    expect(ngMocks.input(ngSelectEl, 'ngModel')).toBe('Pending');

    expect(ngMocks.input(ngSelectEl, 'bindLabel')).toEqual('Pending');
    expect(ngMocks.input(ngSelectEl, 'bindValue')).toEqual('Pending');
  });

  it('should have the Pending CSS class applied', () => {
    const targetComponent = MockRender(WrapperComponent).point.componentInstance;
    const ngSelectEl = ngMocks.find('ng-select');

    expect(ngSelectEl.classes['pending']).toBeTruthy();
  });
});
