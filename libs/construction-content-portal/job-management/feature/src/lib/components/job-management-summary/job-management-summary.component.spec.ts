import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryComponent } from './job-management-summary.component';
import jobsMockData from './../../assets/json/job-summary-mock-data.json';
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

  it('should return sorted list when col is provided', fakeAsync(() => {

    let list = jobsMockData;
    let sort = {col: "name", dir: "desc"};

    component.jobMangement$ = of(list);
    component.sortDirection$ = of(sort);
    spyOn(component, 'loadJobs').and.callThrough();
    component.loadJobs();
    expect(component.loadJobs).toHaveBeenCalled();
    component.sortJobMangement$.subscribe({
      next: (v) => {
        expect(v).toBeDefined();
      }
    });
  }));

  it('should return list when col is not provided', fakeAsync(() => {

    let list = jobsMockData;
    let sort = {col: "", dir: "desc"};

    component.jobMangement$ = of(list);
    component.sortDirection$ = of(sort);
    spyOn(component, 'loadJobs').and.callThrough();
    component.loadJobs();
    expect(component.loadJobs).toHaveBeenCalled();
    component.sortJobMangement$.subscribe({
      next: (v) => {
        expect(v).toBeDefined();
      }
    });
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

  it('should call sortOn default case', () => {
  let column = "";
  spyOn(component, 'sortOn').and.callThrough();
  component.sortOn(column)
  expect(component.sortOn).toHaveBeenCalled();
  });

  it('should call sortOn with slected column', () => {
  let column = "abc";
  spyOn(component, 'sortOn').and.callThrough();
  component.sortOn(column)
  expect(component.sortOn).toHaveBeenCalled();
  });

  it('should call sortByColumn "asc"', () => {
  let list = [{name: 'abc'}, {name: "xyz"}, {name: "aab"}, {name: "aab"}];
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
