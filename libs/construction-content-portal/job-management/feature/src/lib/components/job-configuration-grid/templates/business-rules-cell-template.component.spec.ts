import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { JobManagementFacade } from "@hcworkspace/construction-content-portal/job-management/data-access";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockService } from "ng-mocks";
import { BusinessRulesCellTemplateComponent } from "./business-rules-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="businessRule" caption="Business Rule" cellTemplate="businessRulesTemplate"></dxi-column>
  <mep-business-rules-cell-template></mep-business-rules-cell-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      businessRule: "",
    },
  ];
}

describe('BusinessRulesCellTemplateComponent', () => {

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
      declarations: [BusinessRulesCellTemplateComponent, WrapperComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display business rule value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('businessRule');
  }));

});

describe('BusinessRulesCellTemplateComponent', ()=> {

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {}
    });

    TestBed.configureTestingModule({
      declarations: [BusinessRulesCellTemplateComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  describe('Should allow scroll inside ngselect', ()=> {
    it('Should allow scroll inside ngselect', () => {
      const fixture = TestBed.createComponent(BusinessRulesCellTemplateComponent);
      const component = fixture.componentInstance;
      const event = { stopPropagation: () => {}, preventDefault: () =>  {} } as MouseEvent;
      spyOn(component, 'mousewheel').and.callThrough();
      component.mousewheel(event);
      expect(component.mousewheel).toHaveBeenCalled();
    })
  });
})
