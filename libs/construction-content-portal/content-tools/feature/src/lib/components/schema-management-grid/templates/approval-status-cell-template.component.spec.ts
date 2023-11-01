import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ApprovalStatusCellTemplateComponent } from './approval-status-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="approvalStatus" caption="Approval Status" cellTemplate="approvalStatusTemplate"></dxi-column>
    <mep-approval-status-cell-template></mep-approval-status-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      approvalStatus: '',
    },
  ];
}

describe('ApprovalStatusCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, DevExtremeModule],
      declarations: [ApprovalStatusCellTemplateComponent, WrapperComponent],
      providers: [],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display approval status value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('approvalStatus');
  }));
});

describe('ApprovalStatusCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ApprovalStatusCellTemplateComponent],
      providers: [],
    }).compileComponents();
  }));

  describe('should toggle approval status', () => {
    const cases = [
      {
        data: { approvalStatus: 'Approved' },
        expected: 'Not Approved',
      },
      {
        data: { approvalStatus: 'Not Approved' },
        expected: 'Approved',
      },
      {
        data: { approvalStatus: 'Pending Approval' },
        expected: 'Pending Approval',
      },
    ];
    cases.forEach((data) => {
      it('should change the approval status', () => {
        const fixture = TestBed.createComponent(ApprovalStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        const spy = spyOn(component.emitApprovalStatusValue, 'emit');

        spyOn(component, 'approvalStatus').and.callThrough();
        component.approvalStatus(data, data.data.approvalStatus);
        expect(spy).toHaveBeenCalled();
        expect(data.data.approvalStatus).toEqual(data.expected);
      });
    });
  });
});
