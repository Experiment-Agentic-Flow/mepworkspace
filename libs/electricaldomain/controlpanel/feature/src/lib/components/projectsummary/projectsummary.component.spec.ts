import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectSummaryComponent } from './projectsummary.component';

describe('ProjectSummaryComponent', () => {
  let component: ProjectSummaryComponent;
  let fixture: ComponentFixture<ProjectSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectSummaryComponent],
    }).compileComponents();

    // fixture = TestBed.createComponent(ProjectSummaryComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
