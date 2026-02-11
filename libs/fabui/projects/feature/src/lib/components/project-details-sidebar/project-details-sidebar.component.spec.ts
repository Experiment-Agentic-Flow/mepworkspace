import { ComponentRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Project } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { ProjectDetailsSidebarComponent } from './project-details-sidebar.component';
import { featureScopeFactory } from '../../transloco.scope';
import enUS from '../../assets/i18n/en-US.json';

let translocoService: TranslocoService;
describe('ProjectDetailsSidebarComponent', () => {
  let component: ProjectDetailsSidebarComponent;
  let fixture: ComponentFixture<ProjectDetailsSidebarComponent>;
  let componentRef: ComponentRef<ProjectDetailsSidebarComponent>;
  let mockDataAccessFacade: jest.Mocked<DataAccessFacade>;

  const mockProject: Project = {
    id: '1',
    name: 'Test Project',
    description: 'Test Description',
  } as Project;

  beforeEach(async () => {
    mockDataAccessFacade = {
      locationRegionPicklist$: of([
        { key: 'US-CA', value: 'California' },
        { key: 'US-NY', value: 'New York' },
      ]),
    } as jest.Mocked<DataAccessFacade>;

    await TestBed.configureTestingModule({
      imports: [
        ProjectDetailsSidebarComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { projects: enUS } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
        TranslocoLocaleModule,

      ],
      providers: [
        provideMockStore({ initialState: {} }),
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: TRANSLOCO_SCOPE,
              useFactory: featureScopeFactory,
              multi: true,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    translocoService = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(ProjectDetailsSidebarComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;

    // Set required inputs
    componentRef.setInput('project', mockProject);
    componentRef.setInput('totalModels', 10);
    componentRef.setInput('totalWorkPackages', 20);
    componentRef.setInput('completedWorkPackages', 15);
    componentRef.setInput('activeWorkPackages', 5);
    componentRef.setInput('progressPercentage', 75);
    componentRef.setInput('teamMembers', 8);
    componentRef.setInput('projectManager', 'John Doe');
    componentRef.setInput('foreman', 'Jane Smith');
    componentRef.setInput('priority', 'medium');
    componentRef.setInput('projectTags', ['tag1', 'tag2']);
    componentRef.setInput('createdDate', '2024-01-01');
    componentRef.setInput('lastModifiedDate', '2024-01-15');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('showPriorityBadge', () => {
    it('should return false when priority is medium', () => {
      componentRef.setInput('priority', 'medium');
      fixture.detectChanges();
      expect(component.showPriorityBadge()).toBe(false);
    });

    it('should return true when priority is high', () => {
      componentRef.setInput('priority', 'high');
      fixture.detectChanges();
      expect(component.showPriorityBadge()).toBe(true);
    });

    it('should return true when priority is critical', () => {
      componentRef.setInput('priority', 'critical');
      fixture.detectChanges();
      expect(component.showPriorityBadge()).toBe(true);
    });

    it('should return true when priority is low', () => {
      componentRef.setInput('priority', 'low');
      fixture.detectChanges();
      expect(component.showPriorityBadge()).toBe(true);
    });
  });

  describe('getPriorityColor', () => {
    it('should return danger for critical priority', () => {
      componentRef.setInput('priority', 'critical');
      fixture.detectChanges();
      expect(component.getPriorityColor()).toBe('danger');
    });

    it('should return danger for high priority', () => {
      componentRef.setInput('priority', 'high');
      fixture.detectChanges();
      expect(component.getPriorityColor()).toBe('danger');
    });

    it('should return tertiary for low priority', () => {
      componentRef.setInput('priority', 'low');
      fixture.detectChanges();
      expect(component.getPriorityColor()).toBe('tertiary');
    });

    it('should return warning for medium priority', () => {
      componentRef.setInput('priority', 'medium');
      fixture.detectChanges();
      expect(component.getPriorityColor()).toBe('warning');
    });

    it('should return warning for unknown priority', () => {
      componentRef.setInput('priority', 'unknown');
      fixture.detectChanges();
      expect(component.getPriorityColor()).toBe('warning');
    });
  });

  describe('formatDate', () => {
    it('should format string date correctly', () => {
      const result = component.formatDate('2024-01-15');
      expect(result).toBe('Jan 15, 2024');
    });

    it('should format Date object correctly', () => {
      const date = new Date('2024-01-15');
      const result = component.formatDate(date);
      expect(result).toBe('Jan 15, 2024');
    });

    it('should return N/A for empty string', () => {
      const spy = jest.spyOn(translocoService, 'translate').mockReturnValue('N/A');
      const result = component.formatDate('');
      expect(result).toBe('N/A');
      expect(spy).toHaveBeenCalledWith('sharedComponents.common.na');
    });

    it('should return N/A for null', () => {
      const spy = jest.spyOn(translocoService, 'translate').mockReturnValue('N/A');
      const result = component.formatDate(null as any);
      expect(result).toBe('N/A');
      expect(spy).toHaveBeenCalledWith('sharedComponents.common.na');
    });

    it('should return N/A for undefined', () => {
      const spy = jest.spyOn(translocoService, 'translate').mockReturnValue('N/A');
      const result = component.formatDate(undefined as any);
      expect(result).toBe('N/A');
      expect(spy).toHaveBeenCalledWith('sharedComponents.common.na');
    });
  });

  describe('inputs', () => {
    it('should accept and store project input', () => {
      expect(component.project()).toEqual(mockProject);
    });

    it('should accept and store totalModels input', () => {
      expect(component.totalModels()).toBe(10);
    });

    it('should accept and store totalWorkPackages input', () => {
      expect(component.totalWorkPackages()).toBe(20);
    });

    it('should accept and store completedWorkPackages input', () => {
      expect(component.completedWorkPackages()).toBe(15);
    });

    it('should accept and store activeWorkPackages input', () => {
      expect(component.activeWorkPackages()).toBe(5);
    });

    it('should accept and store progressPercentage input', () => {
      expect(component.progressPercentage()).toBe(75);
    });

    it('should accept and store teamMembers input', () => {
      expect(component.teamMembers()).toBe(8);
    });

    it('should accept and store projectManager input', () => {
      expect(component.projectManager()).toBe('John Doe');
    });

    it('should accept and store foreman input', () => {
      expect(component.foreman()).toBe('Jane Smith');
    });

    it('should accept and store projectTags input', () => {
      expect(component.projectTags()).toEqual(['tag1', 'tag2']);
    });

    it('should accept and store createdDate input', () => {
      expect(component.createdDate()).toBe('2024-01-01');
    });

    it('should accept and store lastModifiedDate input', () => {
      expect(component.lastModifiedDate()).toBe('2024-01-15');
    });
  });

  describe('getProjectAddress', () => {
    it('should return formatted address when project has address information', () => {
      const projectWithAddress = {
        ...mockProject,
        address: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'NY',
          zipCode: '12345',
        },
      } as Project;

      componentRef.setInput('project', projectWithAddress);
      fixture.detectChanges();

      const result = component.getProjectAddress();
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });

    it('should handle project without address information', () => {
      const projectWithoutAddress = {
        ...mockProject,
        address: undefined,
      } as Project;

      componentRef.setInput('project', projectWithoutAddress);
      fixture.detectChanges();

      const result = component.getProjectAddress();
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });

    it('should handle project with partial address information', () => {
      const projectWithPartialAddress = {
        ...mockProject,
        address: {
          street: '456 Oak Ave',
          city: 'Springfield',
          // missing state and zipCode
        },
      } as Project;

      componentRef.setInput('project', projectWithPartialAddress);
      fixture.detectChanges();

      const result = component.getProjectAddress();
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
  });
});
