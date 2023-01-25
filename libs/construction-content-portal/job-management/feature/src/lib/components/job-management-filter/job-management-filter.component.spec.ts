import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { JobManagementFilterComponent } from './job-management-filter.component';

describe('JobManagementFilterComponent', () => {
  let component: JobManagementFilterComponent;
  let fixture: ComponentFixture<JobManagementFilterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule
      ],
      declarations: [ JobManagementFilterComponent ],
      providers: []
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobManagementFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call changeSelection', () => {
    let index = 1;
    let event = {target: {checked: true}};
    let item = "Pricing";

    spyOn(component, 'changeSelection').and.callThrough();
    component.changeSelection(event, index, item);
    expect(component.changeSelection).toHaveBeenCalled();

  })

  it('should call changeSelection', () => {
    let index = 1;
    let event = {target: {checked: false}};
    let item = "Pricing";

    spyOn(component, 'changeSelection').and.callThrough();
    component.changeSelection(event, index, item);
    expect(component.changeSelection).toHaveBeenCalled();

  })
});
