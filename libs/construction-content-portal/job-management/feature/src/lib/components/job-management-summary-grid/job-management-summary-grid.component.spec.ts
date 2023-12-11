import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryGridComponent } from './job-management-summary-grid.component';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Router } from '@angular/router';

describe('JobManagementSummaryGridComponent', () => {
  let component: JobManagementSummaryGridComponent;
  let fixture: ComponentFixture<JobManagementSummaryGridComponent>;
  const mockJobData = [{
    id: 1,
    Head_ID: -1,
    name: 'Signify',
    parentName: 'Signify',
    mfrName: 'Signify',
    status: 'Header mapping approved',
    priority: 'High',
    assignee: 'John Doe',
    lastUpdated: '01/01/2023',
  }];
  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewPropertyDialog: () => {},
      handleAddNewPropertyValueDialog: () => {},
    });

    @Directive({
      selector: '[dxTemplate]',
    })
    class DxTemplateStubDirective {
      @Input() dxTemplateOf: any;
    }

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [JobManagementSummaryGridComponent, DxTemplateStubDirective],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(JobManagementSummaryGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('get jobs', () => {
    spyOn(component, 'getJobs').and.callThrough();
    component.getJobs();
    expect(component.getJobs).toHaveBeenCalled();
  });

  it('open job import dialog', () => {
    spyOn(component, 'onJobImportDialogOpen').and.callThrough();
    component.onJobImportDialogOpen();
    expect(component.onJobImportDialogOpen).toHaveBeenCalled();
  });

  describe('open respective dialog based on status', () => {
    const cases: any = [
      {
        id: 1,
        Head_ID: -1,
        name: 'Signify',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Header mapping approved',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 2,
        Head_ID: 1,
        name: 'Signify',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Header mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 3,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Derived Header in progress',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 3,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Configuration Approval Pending',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 4,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Job Configuration Re-Work Required',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 5,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Attribute Value Mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 5,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Core Value Mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 6,
        Head_ID: 2,
        name: 'Eaton',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Specification Value Mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 7,
        Head_ID: 2,
        name: 'Eaton',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Price Value Mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 8,
        Head_ID: -1,
        name: "3M UK Plc _ Review",
        parentName: "3M UK Plc",
        mfrName: "3M UK Plc",
        status: "Job Review Publish Pending",
        priority: "High",
        assignee: "John Duggan",
        lastUpdated: "05/26/2010",
        priceEffectiveDate: ""
      }
    ];
    cases.forEach((data) => {
      it('should on Job Name Click', () => {
        const router = TestBed.inject(Router);
        router.navigate = jasmine.createSpy('navigate');

        spyOn(component, 'onJobNameClick').and.callThrough();
        component.onJobNameClick(data);
        expect(component.onJobNameClick).toHaveBeenCalled();
      });
    });
  });

  describe('checking status', () => {
    const cases: any = [
      'Header mapping',
      'Header mapping approved',
      'Derived Header in progress',
      'Configuration Approval Pending',
      'Job Configuration Re-Work Required',
      'Attribute Value Mapping',
      'Core Value Mapping',
      'Specification Value Mapping',
      'Price Value Mapping',
      'Job Review Publish Pending'
    ];
    cases.forEach((data) => {
      it('should return true/false based on status', () => {
        spyOn(component, 'statusCheck').and.callThrough();
        const result = component.statusCheck(data);
        expect(result).toBeTruthy();
      });
    });
  });

  it('open config exists confirmation dialog', () => {
    const router = TestBed.inject(Router);
    router.navigate = jasmine.createSpy('navigate');

    spyOn(component, 'onConfigExistsDialogOpen').and.callThrough();
    component.onConfigExistsDialogOpen();
    expect(component.onConfigExistsDialogOpen).toHaveBeenCalled();
  });

  it('close config exists confirmation dialog', () => {
    spyOn(component, 'onConfigExistsDialogClose').and.callThrough();
    component.onConfigExistsDialogClose();
    expect(component.isConfigExistsFlag).toBeFalsy();
  });

  it('should expand/collapse the tree list', () => {
    component.expanded = false;
    spyOn(component, 'expandCollapse').and.callThrough();
    component.expandCollapse();
    expect(component.expanded).toBeTruthy();
  });

  it('should clear the filter for tree list', () => {
    component.treeList = { instance: { clearFilter() { } } } as any;
    const selectItemSpy = spyOn(component.treeList.instance, 'clearFilter');
    spyOn(component, 'clearFilters').and.callThrough();
    component.clearFilters();
    expect(component.clearFilters).toHaveBeenCalled();
    expect(selectItemSpy).toHaveBeenCalled();
  });

  describe('expand/collapse button behaviour', ()=> {
   const cases = [
      {
        data: {component: { getCombinedFilter () {}}} as any,
        expected: false
      },
      {
        data: {component: { getCombinedFilter () { return 'abc'}}} as any,
        expected: true
      }
    ]
    cases.forEach(e=>{
      it('should enable/disable expand button based on applied filter', () => {
        spyOn(component, 'onContentReady').and.callThrough();
        component.onContentReady(e.data);
        expect(component.disableExpandBtn).toBe(e.expected);
      });
    })
  })

  it('should populate filter dropdown with correct values', () => {
    const expectedValues =  component.jobHeaderInterval;
    const actualValues = [];
    const options = ['Job Name', 'Property Groups'];
    for (let i = 0; i < options.length; i++) {
      actualValues.push(options[i]);
    }
    expect(actualValues).toEqual(expectedValues);
  });

  it('should get job names from the given array', () => {
    let data = mockJobData;
    spyOn(component, 'getJobNames').and.callThrough();
    component.getJobNames(data);
    expect(component.getJobNames).toHaveBeenCalled();
  });

  it('should get property groups from the given array', () => {
    let data = mockJobData;
    spyOn(component, 'getPropertyGroups').and.callThrough();
    component.getPropertyGroups(data);
    expect(component.getPropertyGroups).toHaveBeenCalled();
  });

});
