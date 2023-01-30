import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobImportComponent } from './job-import.component';

describe('JobImportComponent', () => {
  let component: JobImportComponent;
  let fixture: ComponentFixture<JobImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobImportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
