import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { JobManagementFacade } from "@hcworkspace/construction-content-portal/job-management/data-access";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockService } from "ng-mocks";
import { ImportedHeaderCellTemplateComponent } from "./imported-header-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="importedFileHeader" caption="Imported file header" cellTemplate="importedHeaderTemplate"></dxi-column>
  <mep-imported-header-cell-template></mep-imported-header-cell-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      importedFileHeader: "",
    },
  ];
}

describe('ImportedHeaderCellTemplateComponent', () => {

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
      declarations: [ImportedHeaderCellTemplateComponent, WrapperComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display imported header value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('importedFileHeader');
  }));

});