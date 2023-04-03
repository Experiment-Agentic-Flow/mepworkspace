import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { JobManagementFacade } from "@hcworkspace/construction-content-portal/job-management/data-access";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockService } from "ng-mocks";
import { ApprovalStatusCellTemplateComponent } from "./approval-status-cell-template.component";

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
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {}
    });

    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        DevExtremeModule
      ],
      declarations: [ApprovalStatusCellTemplateComponent, WrapperComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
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

describe('ApprovalStatusCellTemplateComponent', ()=> {

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {}
    });

    TestBed.configureTestingModule({
      declarations: [ApprovalStatusCellTemplateComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  describe('should toggle approval status', () => {
    const cases = [
      {
        data: {approvalStatus: "Approved"}
      },
      {
        data: {approvalStatus: "Not Approved"}
      },
    ];
    cases.forEach(data=>{
      it('should change the approval status', () => {
        const fixture = TestBed.createComponent(ApprovalStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        const spy = spyOn(component.emitApprovalStatusValue, 'emit');

        spyOn(component, 'approvalStatus').and.callThrough();
        component.approvalStatus(data);
        expect(component.approvalStatus).toHaveBeenCalled();
        expect(spy).toHaveBeenCalled();
      });
    });
  });

});
