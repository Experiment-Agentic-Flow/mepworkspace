import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDashboardComponent } from './project-dashboard.component';
import { ProjectStatus, ProjectPriority } from '@hcworkspace/fabui-design/shared/data-access';

const MOCK_PROJECT = {
  id: 'PROJ-001',
  name: 'Test Project',
  location: 'Test Location',
  status: ProjectStatus.Active,
  priority: ProjectPriority.High,
  description: 'Test description',
  materialType: 'mixed',
  budget: 100000,
  spent: 50000,
  completion: 65,
  teamSize: 10,
  startDate: new Date(),
  estimatedCompletion: new Date(),
};

describe('ProjectDashboardComponent', () => {
  let component: ProjectDashboardComponent;
  let fixture: ComponentFixture<ProjectDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDashboardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDashboardComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('project', MOCK_PROJECT);
    fixture.componentRef.setInput('progressPercentage', 65);
    fixture.componentRef.setInput('totalWorkPackages', 10);
    fixture.componentRef.setInput('completedWorkPackages', 4);
    fixture.componentRef.setInput('activeWorkPackages', 3);
    fixture.componentRef.setInput('teamMembers', 10);
    fixture.componentRef.setInput('totalModels', 5);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct metric values', () => {
    expect(component.getMetricValue(0)).toBe('65%');
    expect(component.getMetricValue(1)).toBe('10');
    expect(component.getMetricValue(2)).toBe('4');
    expect(component.getMetricValue(3)).toBe('10');
  });

  it('should compute active project status class', () => {
    expect(component.projectStatusClass()).toBe('status-active');
  });

  it('should compute on-hold status class', () => {
    fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: ProjectStatus.OnHold });
    fixture.detectChanges();
    expect(component.projectStatusClass()).toBe('status-on-hold');
  });
});
