import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryComponent } from './job-management-summary.component';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';


describe('JobManagementSummaryComponent', () => {
  let component: JobManagementSummaryComponent;
  let fixture: ComponentFixture<JobManagementSummaryComponent>;

  beforeEach(waitForAsync(() => {
     TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule
      ],
      declarations: [ JobManagementSummaryComponent ],
      providers: [
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobManagementSummaryComponent);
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

  it('load jobs', () => {
    let list = [
      {
        "id": "1",
        "name": "ajob1",
        "mfrName": "Signify",
        "status": "Header mapping",
        "priority": "Low",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
    ]
    let sort = {col: "", dir: "desc"}  

    spyOn(component, 'loadJobs').and.callThrough();
    component.loadJobs();
    expect(component.loadJobs).toHaveBeenCalled();

  });

  it('should initialize user and product data', fakeAsync(() => {
    let list = [
      {
        "id": "1",
        "name": "ajob1",
        "mfrName": "Signify",
        "status": "Header mapping",
        "priority": "Low",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "2",
        "name": "bjob2",
        "mfrName": "Spotify",
        "status": "ELT in progress",
        "priority": "High",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "3",
        "name": "cjob3",
        "mfrName": "Spiro Tech",
        "status": "Approved",
        "priority": "Medium",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "4",
        "name": "ejob4",
        "mfrName": "Trade Service",
        "status": "Rules configuration",
        "priority": "Medium",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "5",
        "name": "djob5",
        "mfrName": "Eaton",
        "status": "Final Approval",
        "priority": "High",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "6",
        "name": "ajob6",
        "mfrName": "Eaton",
        "status": "Header mapping",
        "priority": "Low",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "7",
        "name": "bjob7",
        "mfrName": "Eaton",
        "status": "ELT in progress",
        "priority": "High",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "8",
        "name": "cjob8",
        "mfrName": "Eaton",
        "status": "Approved",
        "priority": "Medium",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "4",
            "name": "ejob4",
            "mfrName": "12131415",
            "status": "Attribution",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "5",
            "name": "djob5",
            "mfrName": "16171819",
            "status": "Specifications",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      },
      {
        "id": "9",
        "name": "ejob9",
        "mfrName": "Eaton",
        "status": "Rules configuration",
        "priority": "Medium",
        "assignee": "John Doe",
        "lastUpdated": "01/01/2023",
        "subJob": [
          {
            "id": "1",
            "name": "Reference IDs",
            "mfrName": "720197",
            "status": "Header mapping",
            "priority": "Low",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "2",
            "name": "Core Properties",
            "mfrName": "123456",
            "status": "ELT in progress",
            "priority": "High",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          },
          {
            "id": "3",
            "name": "cjob3",
            "mfrName": "7891011",
            "status": "Pricing",
            "priority": "Medium",
            "assignee": "John Doe",
            "lastUpdated": "01/01/2023"
          }
        ]
      }
    ]
    
    let sort = {col: "", dir: "desc"}  

    component.jobMangement$ = of(list)
    component.sortDirection$ = of(sort)
    tick();

    component.sortJobMangement$.subscribe({
      next: (v: any) => {
        console.log(v)
        expect(v).toEqual(list);
      }
    })
}));

  it('should opens subjobs dropdown', () => {
    let job = {
      id: "1",
      name: "ajob1",
      mfr: "720197",
      status: "Header mapping",
      priority: "Low",
      assignee: "John Doe",
      lastUpdated: "01/01/2023",
      hasSubJobs: false
    }
    spyOn(component, 'subJobDropdown').and.callThrough();
    component.subJobDropdown(job);
    expect(job.hasSubJobs).toBeTruthy();
    expect(component.subJobDropdown).toHaveBeenCalled();
   });

   it('should call sortOn', () => {
    let column = "abc"
    spyOn(component, 'sortOn').and.callThrough();
    component.sortOn(column)
    expect(component.sortOn).toHaveBeenCalled();
   });

   it('should call sortByColumn "asc"', () => {
    let list: any = [{name: 'abc'}, {name: "xyz"}, {name: "aab"}, {name: "aab"}];
    let column = "name";
    let direction = "asc";
    spyOn(component, 'sortByColumn').and.callThrough();
    let data = component.sortByColumn(list, column, direction)
    expect(data).toBe(list);
   });

   it('should call sortByColumn "desc"', () => {
    let list: any = [{name: 'abc'}, {name: "xyz"}, {name: "aab"}, {name: "aab"}];
    let column = "name";
    spyOn(component, 'sortByColumn').and.callThrough();
    let data = component.sortByColumn(list, column)
    expect(data).toBe(list);
   });


});
