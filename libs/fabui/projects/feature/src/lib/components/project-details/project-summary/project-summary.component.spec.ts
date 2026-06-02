import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Project } from '@hcworkspace/fabui/projects/model';
import { ProjectSummaryComponent } from './project-summary.component';

describe('ProjectSummaryComponent', () => {
  let component: ProjectSummaryComponent;
  let fixture: ComponentFixture<ProjectSummaryComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        ProjectSummaryComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection()],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.project()).toBeNull();
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
    expect(component.totalWorkPackages()).toBe(0);
    expect(component.completedWorkPackages()).toBe(0);
    expect(component.activeWorkPackages()).toBe(0);
  });

  it('should reflect project input', () => {
    const project = { id: 'project-1', name: 'Alpha' } as Project;
    fixture.componentRef.setInput('project', project);
    fixture.detectChanges();

    expect(component.project()).toEqual(project);
  });

  it('should compute progressPercentage correctly', () => {
    fixture.componentRef.setInput('totalWorkPackages', 10);
    fixture.componentRef.setInput('completedWorkPackages', 4);
    fixture.detectChanges();

    expect(component['progressPercentage']()).toBe(40);
  });

  it('should return 0 progress when totalWorkPackages is 0', () => {
    fixture.componentRef.setInput('totalWorkPackages', 0);
    fixture.componentRef.setInput('completedWorkPackages', 0);
    fixture.detectChanges();

    expect(component['progressPercentage']()).toBe(0);
  });

  it('should round progressPercentage', () => {
    fixture.componentRef.setInput('totalWorkPackages', 3);
    fixture.componentRef.setInput('completedWorkPackages', 1);
    fixture.detectChanges();

    expect(component['progressPercentage']()).toBe(33);
  });
});
