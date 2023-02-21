import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { JobConfigurationGridColumnDefinition } from './configuration/job-configuration-grid-column-definition';
import { JobConfigurationGridConfig } from './configuration/job-configuration-grid-config';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { JobConfigurationGridComponent } from './job-configuration-grid.component';
import { of } from 'rxjs';

describe('JobConfigurationGridComponent', () => {
  let component: JobConfigurationGridComponent;
  let fixture: ComponentFixture<JobConfigurationGridComponent>;

  beforeEach(waitForAsync(() => {
    const mockGridOptions = () => ({
      height: '500px',
      editing: {},
      columns: [{}] as any,
      dataSource: [],
    });

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewHeader: () => {},
      addNewHeader$: of({
        id: 123,
        importedFileHeader: 'UPC',
        sampleValue: '1223',
        mappedTo: 'UPC',
        businessRule: 'Rule 1',
        notes: null,
        mapStatus: 'User Created',
        approvalStatus: false,
      }),
    });

    const jobConfigGridColumnDefinitionStub = MockService(JobConfigurationGridColumnDefinition, {
      importedFileHeader: { dataField: 'importedFileHeader' },
      mappedTo: { dataField: 'mappedTo' },
      businessRule: { dataField: 'businessRule' },
      notes: { dataField: 'notes' },
      mapStatus: { dataField: 'mapStatus' },
      approvalStatus: { dataField: 'approvalStatus' },
    });

    const gridConfigFactoryStub = MockService(JobConfigurationGridConfig, {
      getGridOptions: () => mockGridOptions(),
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
      ],
      declarations: [JobConfigurationGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: JobConfigurationGridColumnDefinition, useFactory: () => jobConfigGridColumnDefinitionStub },
        { provide: JobConfigurationGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('100%');
    });

    it('should set the width to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing!.mode).toEqual('cell');
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling!.showScrollbar).toEqual('onHover');
    });

    it('should not display row lines', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.showRowLines).toBeFalsy();
    });

    it('should not display column lines', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.showColumnLines).toBeFalsy();
    });

    it('should set the sorting mode to single', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.sorting.mode).toEqual('single');
    });
  });
});
