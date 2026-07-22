import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Project } from '@hcworkspace/fabui/projects/models';
import { ProjectSummaryComponent } from './project-summary.component';

describe('ProjectSummaryComponent', () => {
  let component: ProjectSummaryComponent;
  let fixture: ComponentFixture<ProjectSummaryComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    // Mock ResizeObserver for testing (must be after resetAllMocks)
    global.ResizeObserver = jest.fn().mockImplementation(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));

    TestBed.overrideComponent(ProjectSummaryComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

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

  it('should return empty string from getStatusColor when status is null', () => {
    expect(component.getStatusColor(null)).toBe('');
  });

  it('should return empty string from getStatusColor when status is empty string', () => {
    expect(component.getStatusColor('')).toBe('');
  });

  it('should resolve primary color for active status', () => {
    expect(component.getStatusColor('active')).toBe('primary');
  });

  it('should resolve danger color for on-hold status', () => {
    expect(component.getStatusColor('on-hold')).toBe('danger');
  });

  it('should resolve success color for completed status', () => {
    expect(component.getStatusColor('completed')).toBe('success');
  });

  it('should return empty string from getStatusColor for unknown status', () => {
    expect(component.getStatusColor('unknown-status')).toBe('');
  });

  it('should return mapped color when status is in mappedPickLists', () => {
    fixture.componentRef.setInput('mappedPickLists', {
      status: [{ value: 'active', label: 'Active' }],
    });
    fixture.detectChanges();

    expect(component.getStatusColor('active')).toBe('primary');
  });

  it('should return empty string from getStatusLabel when status is null', () => {
    expect(component.getStatusLabel(null)).toBe('');
  });

  it('should return empty string from getStatusLabel when status is empty string', () => {
    expect(component.getStatusLabel('')).toBe('');
  });

  it('should return raw value from getStatusLabel when not in mappedPickLists', () => {
    expect(component.getStatusLabel('custom-status')).toBe('custom-status');
  });

  it('should return mapped label from getStatusLabel when status is in mappedPickLists', () => {
    fixture.componentRef.setInput('mappedPickLists', {
      status: [{ value: 'active', label: 'Active Status' }],
    });
    fixture.detectChanges();

    expect(component.getStatusLabel('active')).toBe('Active Status');
  });

  it('should fall back to entry value as label when label is missing in mappedPickLists', () => {
    fixture.componentRef.setInput('mappedPickLists', {
      status: [{ value: 'active', label: undefined }],
    });
    fixture.detectChanges();

    expect(component.getStatusLabel('active')).toBe('active');
  });

  it('should skip entries with null value when building statusMetaMap', () => {
    fixture.componentRef.setInput('mappedPickLists', {
      status: [{ value: null, label: 'No Key' }],
    });
    fixture.detectChanges();

    expect(component.getStatusColor(null)).toBe('');
  });
});
