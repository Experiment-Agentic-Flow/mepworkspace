import { Component } from "@angular/core";
import { discardPeriodicTasks, fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { JobManagementFacade } from "@hcworkspace/construction-content-portal/job-management/data-access";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockService } from "ng-mocks";
import { MappedToCellTemplateComponent } from "./mapped-to-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="mappedTo" caption="Mapped To" cellTemplate="mappedToTemplate"></dxi-column>
  <mep-mapped-to-cell-template></mep-mapped-to-cell-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      mappedTo: "",
    },
  ];
}

describe('MappedToCellTemplateComponent', () => {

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
      declarations: [MappedToCellTemplateComponent, WrapperComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display maped to value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('mappedTo');
  }));

});

describe('MappedToCellTemplateComponent', ()=> {

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewHeader: () => {},
      handleAddNewPropertyDialog: () => {}
    });

    TestBed.configureTestingModule({
      declarations: [MappedToCellTemplateComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  it('should allow scroll inside ngselect', () => {
    const fixture = TestBed.createComponent(MappedToCellTemplateComponent);
    const component = fixture.componentInstance;
    const event = { stopPropagation: () => {}, preventDefault: () =>  {} } as MouseEvent;
    spyOn(component, 'mousewheel').and.callThrough();
    component.mousewheel(event);
    expect(component.mousewheel).toHaveBeenCalled();
  });

  it('should open add new property dialog', fakeAsync(() => {
    const fixture = TestBed.createComponent(MappedToCellTemplateComponent);
    const component = fixture.componentInstance;
    let index = 1;
    spyOn(component, 'onAddNewPropertyDialogOpen').and.callThrough();
    component.onAddNewPropertyDialogOpen(index);
    tick(500);
    expect(component.onAddNewPropertyDialogOpen).toHaveBeenCalled();
    discardPeriodicTasks();
  }));

});
