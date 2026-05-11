import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDashboardComponent, DashboardModel } from './project-dashboard.component';
import { ProjectStatus, ProjectPriority } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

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

  describe('getMetricValue', () => {
    it('should return correct values for valid indices', () => {
      expect(component.getMetricValue(0)).toBe('65%');
      expect(component.getMetricValue(1)).toBe('10');
      expect(component.getMetricValue(2)).toBe('4');
      expect(component.getMetricValue(3)).toBe('10');
    });

    it('should return 0 for an unknown index', () => {
      expect(component.getMetricValue(99)).toBe('0');
    });
  });

  describe('projectStatusClass', () => {
    it('should return status-active for Active projects', () => {
      expect(component.projectStatusClass()).toBe('status-active');
    });

    it('should return status-on-hold for OnHold projects', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: ProjectStatus.OnHold });
      fixture.detectChanges();
      expect(component.projectStatusClass()).toBe('status-on-hold');
    });

    it('should return status-completed for Completed projects', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: ProjectStatus.Completed });
      fixture.detectChanges();
      expect(component.projectStatusClass()).toBe('status-completed');
    });
  });

  describe('projectStatusLabel', () => {
    it('should return In Progress for Active status', () => {
      expect(component.projectStatusLabel()).toBe('In Progress');
    });

    it('should return On Hold for OnHold status', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: ProjectStatus.OnHold });
      fixture.detectChanges();
      expect(component.projectStatusLabel()).toBe('On Hold');
    });

    it('should return Completed for Completed status', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: ProjectStatus.Completed });
      fixture.detectChanges();
      expect(component.projectStatusLabel()).toBe('Completed');
    });

    it('should return Planning for Planning status', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: ProjectStatus.Planning });
      fixture.detectChanges();
      expect(component.projectStatusLabel()).toBe('Planning');
    });

    it('should return Active for unknown status', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, status: 'unknown' as any });
      fixture.detectChanges();
      expect(component.projectStatusLabel()).toBe('Active');
    });
  });

  describe('formatFileSize', () => {
    it('should format gigabytes', () => {
      expect(component.formatFileSize(2_500_000_000)).toBe('2.5 GB');
    });

    it('should format megabytes', () => {
      expect(component.formatFileSize(45_800_000)).toBe('45.8 MB');
    });

    it('should format kilobytes', () => {
      expect(component.formatFileSize(2_500)).toBe('2.5 KB');
    });

    it('should format bytes', () => {
      expect(component.formatFileSize(512)).toBe('512 B');
    });
  });

  describe('getFileExtension', () => {
    it('should return the uppercase extension', () => {
      expect(component.getFileExtension('model.ifc')).toBe('IFC');
      expect(component.getFileExtension('plan.dwg')).toBe('DWG');
    });

    it('should return empty string when there is no extension', () => {
      expect(component.getFileExtension('README')).toBe('');
    });
  });

  describe('projectColor', () => {
    it('should return the project color when set', () => {
      fixture.componentRef.setInput('project', { ...MOCK_PROJECT, color: '#ff0000' });
      fixture.detectChanges();
      expect(component.projectColor()).toBe('#ff0000');
    });

    it('should return default color when project has no color', () => {
      expect(component.projectColor()).toBe('#0063a3');
    });
  });

  describe('isOverdue', () => {
    it('should return false when there is no needByDate', () => {
      expect(component.isOverdue({ status: 'In Progress' } as any)).toBe(false);
    });

    it('should return false when status is Complete', () => {
      const pastDate = new Date('2020-01-01').toISOString();
      expect(component.isOverdue({ needByDate: pastDate, status: 'Complete' } as any)).toBe(false);
    });

    it('should return true when needByDate is in the past and not complete', () => {
      const pastDate = new Date('2020-01-01').toISOString();
      expect(component.isOverdue({ needByDate: pastDate, status: 'In Progress' } as any)).toBe(true);
    });

    it('should return false when needByDate is in the future', () => {
      const futureDate = new Date('2099-01-01').toISOString();
      expect(component.isOverdue({ needByDate: futureDate, status: 'In Progress' } as any)).toBe(false);
    });
  });

  describe('model section partitioning', () => {
    const models: DashboardModel[] = [
      { id: 'm-new', name: 'WCO 4th Floor - Coordination View.trb', fileType: 'trb', size: 1000 },
      { id: 'm-corsa', name: 'Westminster Pipe Demo 2024.trb', fileType: 'trb', size: 2000 },
      { id: 'm-ref', name: 'Architectural Model.trb', fileType: 'trb', size: 3000 },
      { id: 'm-other', name: '4th Floor Electrical.trb', fileType: 'trb', size: 4000 },
    ];

    beforeEach(() => {
      fixture.componentRef.setInput('models', models);
      fixture.componentRef.setInput('tcProjectId', 'tc-project-123');
      fixture.detectChanges();
    });

    it('routes filename-based classifications into the correct sections', () => {
      expect(component.newSectionModels().map((m) => m.id)).toEqual(['m-new']);
      expect(component.corsaSectionModels().map((m) => m.id)).toEqual(['m-corsa', 'm-ref']);
      expect(component.otherSectionModels().map((m) => m.id)).toEqual(['m-other']);
    });

    it('reports hasAnyModels true when any section is populated', () => {
      expect(component.hasAnyModels()).toBe(true);
    });

    it('reports hasAnyModels false when models list is empty', () => {
      fixture.componentRef.setInput('models', []);
      fixture.detectChanges();
      expect(component.hasAnyModels()).toBe(false);
    });

    it('returns CORSA / REF / null badges from getClassificationBadge', () => {
      expect(component.getClassificationBadge(models[1])).toBe('CORSA');
      expect(component.getClassificationBadge(models[2])).toBe('REF');
      expect(component.getClassificationBadge(models[3])).toBeNull();
      expect(component.getClassificationBadge(models[0])).toBeNull();
    });
  });

  describe('output events', () => {
    it('should emit openViewer', () => {
      const spy = jest.fn();
      component.openViewer.subscribe(spy);
      component.onOpenViewer();
      expect(spy).toHaveBeenCalled();
    });

    it('should emit openModel with the model', () => {
      const spy = jest.fn();
      const model: DashboardModel = { id: '1', name: 'test.ifc', fileType: 'ifc', size: 100 };
      component.openModel.subscribe(spy);
      component.onOpenModel(model);
      expect(spy).toHaveBeenCalledWith(model);
    });

    it('should emit openWorkPackageInViewer with the work package', () => {
      const spy = jest.fn();
      const wp = {
        id: 'wp-1',
        name: 'WP',
        packageId: 'PKG-1',
        status: 'Ready',
      } as WorkPackage;
      component.openWorkPackageInViewer.subscribe(spy);
      component.onOpenWorkPackageInViewer(wp);
      expect(spy).toHaveBeenCalledWith(wp);
    });

    it('should emit viewAllWorkPackages', () => {
      const spy = jest.fn();
      component.viewAllWorkPackages.subscribe(spy);
      component.onViewAllWorkPackages();
      expect(spy).toHaveBeenCalled();
    });
  });
});
