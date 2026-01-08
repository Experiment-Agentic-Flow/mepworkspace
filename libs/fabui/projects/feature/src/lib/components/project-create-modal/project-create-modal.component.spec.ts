import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectCreateModalComponent } from './project-create-modal.component';

describe('ProjectCreateModalComponent', () => {
  let component: ProjectCreateModalComponent;
  let fixture: ComponentFixture<ProjectCreateModalComponent>;
  let mockProjectsFacade: Partial<ProjectsFacade>;
  let mockModusWcDateFormatPipe: Partial<ModusWcDateFormatPipe>;

  const mockSelectOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
  ];

  const mockNewProject: Partial<Project> = {
    name: 'Test Project',
    prefix: 'PRJ',
    sequence: '001',
    suffix: 'A',
    status: ProjectStatus.Active,
    priority: ProjectPriority.Medium,
  };

  const mockValidationErrors: Record<string, string> = {
    name: 'Name is required',
  };

  beforeEach(async () => {
    mockProjectsFacade = {
      createProject: jest.fn(),
    };
    mockModusWcDateFormatPipe = {
      transform: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ProjectCreateModalComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ProjectsFacade, useValue: mockProjectsFacade },
        { provide: ModusWcDateFormatPipe, useValue: mockModusWcDateFormatPipe },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCreateModalComponent);
    component = fixture.componentInstance;

    // Set required inputs using signals
    fixture.componentRef.setInput('showCreateModal', true);
    fixture.componentRef.setInput('newProject', mockNewProject);
    fixture.componentRef.setInput('validationErrors', mockValidationErrors);
    fixture.componentRef.setInput('datePickerFormat', 'yyyy-mm-dd');
    fixture.componentRef.setInput('datePickerWeekStartDay', 'monday');
    fixture.componentRef.setInput('projectTypeSelectOptions', mockSelectOptions);
    fixture.componentRef.setInput('locationOptions', mockSelectOptions);
    fixture.componentRef.setInput('countryOptions', mockSelectOptions);
    fixture.componentRef.setInput('buildingTypeOptions', mockSelectOptions);
    fixture.componentRef.setInput('materialOptions', mockSelectOptions);
    fixture.componentRef.setInput('materialTypeOptions', mockSelectOptions);
    fixture.componentRef.setInput('contractTypeOptions', mockSelectOptions);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Inputs', () => {
    it('should accept showCreateModal input', () => {
      expect(component.showCreateModal()).toBe(true);
    });

    it('should accept newProject input', () => {
      expect(component.newProject()).toEqual(mockNewProject);
    });

    it('should accept validationErrors input', () => {
      expect(component.validationErrors()).toEqual(mockValidationErrors);
    });

    it('should accept datePickerFormat input', () => {
      expect(component.datePickerFormat()).toBe('yyyy-mm-dd');
    });

    it('should accept datePickerWeekStartDay input', () => {
      expect(component.datePickerWeekStartDay()).toBe('monday');
    });

    it('should accept all select option inputs', () => {
      expect(component.projectTypeSelectOptions()).toEqual(mockSelectOptions);
      expect(component.locationOptions()).toEqual(mockSelectOptions);
      expect(component.countryOptions()).toEqual(mockSelectOptions);
      expect(component.buildingTypeOptions()).toEqual(mockSelectOptions);
      expect(component.materialOptions()).toEqual(mockSelectOptions);
      expect(component.materialTypeOptions()).toEqual(mockSelectOptions);
      expect(component.contractTypeOptions()).toEqual(mockSelectOptions);
    });
  });

  describe('Initial State', () => {
    it('should initialize with quick tab active', () => {
      expect(component.activeTab()).toBe('quick');
    });

    it('should initialize with project-identification accordion open', () => {
      expect(component.isAccordionOpen('project-identification')).toBe(true);
    });

    it('should expose ProjectStatus enum', () => {
      expect(component.ProjectStatus).toBe(ProjectStatus);
    });

    it('should expose ProjectPriority enum', () => {
      expect(component.ProjectPriority).toBe(ProjectPriority);
    });
  });

  describe('Project Number Computed Signal', () => {
    it('should compute project number from prefix, sequence, and suffix', () => {
      fixture.componentRef.setInput('newProject', {
        prefix: 'PRJ',
        sequence: '001',
        suffix: 'A',
      });
      fixture.detectChanges();
      expect(component.projectNumber()).toBe('PRJ-001-A');
    });

    it('should handle missing prefix', () => {
      fixture.componentRef.setInput('newProject', {
        sequence: '001',
        suffix: 'A',
      });
      fixture.detectChanges();
      expect(component.projectNumber()).toBe('001-A');
    });

    it('should handle missing suffix', () => {
      fixture.componentRef.setInput('newProject', {
        prefix: 'PRJ',
        sequence: '001',
      });
      fixture.detectChanges();
      expect(component.projectNumber()).toBe('PRJ-001');
    });

    it('should handle only sequence', () => {
      fixture.componentRef.setInput('newProject', {
        sequence: '001',
      });
      fixture.detectChanges();
      expect(component.projectNumber()).toBe('001');
    });

    it('should return empty string when all parts are empty', () => {
      fixture.componentRef.setInput('newProject', {
        prefix: '',
        sequence: '',
        suffix: '',
      });
      fixture.detectChanges();
      expect(component.projectNumber()).toBe('');
    });

    it('should filter out whitespace-only values', () => {
      fixture.componentRef.setInput('newProject', {
        prefix: '  ',
        sequence: '001',
        suffix: '  ',
      });
      fixture.detectChanges();
      expect(component.projectNumber()).toBe('001');
    });
  });

  describe('Modal Handlers', () => {
    it('should emit closed event when closeCreateModal is called', () => {
      jest.spyOn(component.closed, 'emit');
      component.closeCreateModal();
      expect(component.closed.emit).toHaveBeenCalled();
    });

    it('should reset activeTab to quick when closing modal', () => {
      component.activeTab.set('advanced');
      component.closeCreateModal();
      expect(component.activeTab()).toBe('quick');
    });

    it('should reset openAccordions when closing modal', () => {
      component.openAccordions.set(new Set(['section1', 'section2']));
      component.closeCreateModal();
      expect(component.openAccordions()).toEqual(new Set(['project-identification']));
    });
  });

  describe('Tab Handlers', () => {
    it('should switch to quick tab', () => {
      component.activeTab.set('advanced');
      component.switchTab('quick');
      expect(component.activeTab()).toBe('quick');
    });

    it('should switch to advanced tab', () => {
      component.switchTab('advanced');
      expect(component.activeTab()).toBe('advanced');
    });
  });

  describe('Accordion Handlers', () => {
    it('should open a closed accordion section', () => {
      const sectionId = 'test-section';
      expect(component.isAccordionOpen(sectionId)).toBe(false);
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(true);
    });

    it('should close an open accordion section', () => {
      const sectionId = 'project-identification';
      expect(component.isAccordionOpen(sectionId)).toBe(true);
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(false);
    });

    it('should maintain other sections when toggling', () => {
      component.openAccordions.set(new Set(['section1', 'section2']));
      component.toggleAccordion('section3');
      expect(component.isAccordionOpen('section1')).toBe(true);
      expect(component.isAccordionOpen('section2')).toBe(true);
      expect(component.isAccordionOpen('section3')).toBe(true);
    });
  });

  describe('Form Field Handlers', () => {
    it('should emit projectFieldUpdate when updateProjectField is called', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');
      component.updateProjectField('name', 'New Name');
      expect(component.projectFieldUpdate.emit).toHaveBeenCalledWith({
        field: 'name',
        value: 'New Name',
      });
    });

    it('should handle string values', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');
      component.updateProjectField('description', 'Test Description');
      expect(component.projectFieldUpdate.emit).toHaveBeenCalledWith({
        field: 'description',
        value: 'Test Description',
      });
    });

    it('should handle number values', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');
      component.updateProjectField('budget', 10000);
      expect(component.projectFieldUpdate.emit).toHaveBeenCalledWith({
        field: 'budget',
        value: 10000,
      });
    });

    it('should handle boolean values', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');
      component.updateProjectField('isActive', true);
      expect(component.projectFieldUpdate.emit).toHaveBeenCalledWith({
        field: 'isActive',
        value: true,
      });
    });

    it('should handle Date values', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');
      const testDate = new Date('2025-01-01');
      component.updateProjectField('startDate', testDate);
      expect(component.projectFieldUpdate.emit).toHaveBeenCalledWith({
        field: 'startDate',
        value: testDate,
      });
    });

    it('should handle undefined values', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');
      component.updateProjectField('endDate', undefined);
      expect(component.projectFieldUpdate.emit).toHaveBeenCalledWith({
        field: 'endDate',
        value: undefined,
      });
    });
  });

  describe('Input Event Handlers', () => {
    it('should extract value from input change event', () => {
      jest.spyOn(component, 'updateProjectField');
      const event = {
        target: { value: 'Test Value' } as HTMLInputElement,
      } as unknown as Event;
      component.onInputChange('name', event);
      expect(component.updateProjectField).toHaveBeenCalledWith('name', 'Test Value');
    });

    it('should handle empty input values', () => {
      jest.spyOn(component, 'updateProjectField');
      const event = {
        target: { value: '' } as HTMLInputElement,
      } as unknown as Event;
      component.onInputChange('name', event);
      expect(component.updateProjectField).toHaveBeenCalledWith('name', '');
    });
  });

  describe('Modus Component Event Handlers', () => {
    describe('onModusInputChange', () => {
      it('should extract value from event.detail.target.value', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: { target: { value: 'Detail Value' } },
        };
        component.onModusInputChange('name', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('name', 'Detail Value');
      });

      it('should fallback to event.target.value', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          target: { value: 'Target Value' },
        };
        component.onModusInputChange('name', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('name', 'Target Value');
      });

      it('should use empty string as default', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {};
        component.onModusInputChange('name', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('name', '');
      });
    });

    describe('onModusSelectChange', () => {
      it('should extract value from event.detail.target.value', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: { target: { value: 'option1' } },
        };
        component.onModusSelectChange('status', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('status', 'option1');
      });

      it('should fallback to event.target.value', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          target: { value: 'option2' },
        };
        component.onModusSelectChange('status', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('status', 'option2');
      });

      it('should fallback to event.detail', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: 'option3',
        };
        component.onModusSelectChange('status', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('status', 'option3');
      });
    });

    describe('onModusNumberChange', () => {
      it('should convert event.detail to number', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: '42',
        } as CustomEvent;
        component.onModusNumberChange('budget', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('budget', 42);
      });

      it('should handle numeric detail values', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: 100,
        } as CustomEvent;
        component.onModusNumberChange('budget', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('budget', 100);
      });
    });

    describe('onModusCheckboxChange', () => {
      it('should extract checked state from event.detail', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: true,
        } as CustomEvent;
        component.onModusCheckboxChange('isActive', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('isActive', true);
      });

      it('should handle false values', () => {
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: false,
        } as CustomEvent;
        component.onModusCheckboxChange('isActive', event);
        expect(component.updateProjectField).toHaveBeenCalledWith('isActive', false);
      });
    });

    describe('onModusDateChange', () => {
      it('should transform date value using pipe', () => {
        const pipeSpy = jest.spyOn(component['modusWcDateFormatPipe'], 'transform').mockReturnValue('2025-01-01');
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: { target: { value: '01-01-2025' } },
        };
        component.onModusDateChange('startDate', event);
        expect(pipeSpy).toHaveBeenCalledWith('01-01-2025', 'yyyy-mm-dd', 'iso8601');
        expect(component.updateProjectField).toHaveBeenCalledWith('startDate', '2025-01-01');
      });

      it('should use correct date format from input', () => {
        fixture.componentRef.setInput('datePickerFormat', 'dd/mm/yyyy');
        fixture.detectChanges();
        const pipeSpy = jest.spyOn(component['modusWcDateFormatPipe'], 'transform').mockReturnValue('2025-12-31');
        jest.spyOn(component, 'updateProjectField');
        const event = {
          detail: { target: { value: '31/12/2025' } },
        };
        component.onModusDateChange('endDate', event);
        expect(pipeSpy).toHaveBeenCalledWith('31/12/2025', 'dd/mm/yyyy', 'iso8601');
      });
    });
  });

  describe('Select Change Handler', () => {
    it('should extract value from select element', () => {
      jest.spyOn(component, 'updateProjectField');
      const event = {
        target: { value: 'selected-option' } as HTMLSelectElement,
      } as unknown as Event;
      component.onSelectChange('type', event);
      expect(component.updateProjectField).toHaveBeenCalledWith('type', 'selected-option');
    });
  });

  describe('Photo Selection Handler', () => {
    it('should emit photoSelected event', () => {
      jest.spyOn(component.photoSelected, 'emit');
      const event = new Event('change');
      component.onPhotoSelected(event);
      expect(component.photoSelected.emit).toHaveBeenCalledWith(event);
    });
  });

  describe('Create Project Handler', () => {
    it('should emit projectCreate event', () => {
      jest.spyOn(component.projectCreate, 'emit');
      component.createProject();
      expect(component.projectCreate.emit).toHaveBeenCalled();
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete modal lifecycle', () => {
      jest.spyOn(component.closed, 'emit');
      jest.spyOn(component.projectCreate, 'emit');

      // User switches to advanced tab
      component.switchTab('advanced');
      expect(component.activeTab()).toBe('advanced');

      // User toggles accordions
      component.toggleAccordion('project-details');
      expect(component.isAccordionOpen('project-details')).toBe(true);

      // User creates project
      component.createProject();
      expect(component.projectCreate.emit).toHaveBeenCalled();

      // User closes modal
      component.closeCreateModal();
      expect(component.closed.emit).toHaveBeenCalled();
      expect(component.activeTab()).toBe('quick');
    });

    it('should handle form field updates across different input types', () => {
      jest.spyOn(component.projectFieldUpdate, 'emit');

      // String input
      component.onInputChange('name', {
        target: { value: 'New Project' } as HTMLInputElement,
      } as unknown as Event);

      // Select input
      component.onSelectChange('status', {
        target: { value: 'active' } as HTMLSelectElement,
      } as unknown as Event);

      // Number input
      component.onModusNumberChange('budget', { detail: 5000 } as CustomEvent);

      // Checkbox input
      component.onModusCheckboxChange('isActive', { detail: true } as CustomEvent);

      expect(component.projectFieldUpdate.emit).toHaveBeenCalledTimes(4);
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid tab switching', () => {
      component.switchTab('advanced');
      component.switchTab('quick');
      component.switchTab('advanced');
      expect(component.activeTab()).toBe('advanced');
    });

    it('should handle toggling same accordion multiple times', () => {
      const sectionId = 'test-section';
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(true);
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(false);
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(true);
    });

    it('should handle null or undefined in project number computation', () => {
      fixture.componentRef.setInput('newProject', {
        prefix: null,
        sequence: undefined,
        suffix: '',
      });
      fixture.detectChanges();
      // Should handle nullish values gracefully
      expect(typeof component.projectNumber()).toBe('string');
    });

    it('should handle event objects with missing properties gracefully', () => {
      jest.spyOn(component, 'updateProjectField');
      const malformedEvent = {} as any;

      expect(() => component.onModusInputChange('field', malformedEvent)).not.toThrow();
      expect(() => component.onModusSelectChange('field', malformedEvent)).not.toThrow();
    });
  });
});
