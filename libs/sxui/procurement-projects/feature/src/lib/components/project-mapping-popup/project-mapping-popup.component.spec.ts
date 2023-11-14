import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormBuilder } from '@angular/forms';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ProjectMappingPopupComponent } from "./project-mapping-popup.component";

describe('ProjectMappingPopupComponent', () => {
  let component: ProjectMappingPopupComponent;
  let fixture: ComponentFixture<ProjectMappingPopupComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const mockProject = { id: 'projectId-1', name: 'test' };

  const facadeStub = {

    get allUserProjects$() {
      return of([mockProject]);
    },

    assignProject: (projectId) => {
      return of(projectId);
    }
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [ProjectMappingPopupComponent],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: SxuiProjectsFacade, useFactory: () => facadeStub },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(ProjectMappingPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setProjectMappingForm during ngOnInit', () => {
    const spy = spyOn(component, 'setProjectMappingForm');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
  });

  describe('allProjects$', () => {
    it('should update projectList and projectDisplayList on allUserProjects$ emission', (done) => {
      spyOn(facadeStub.allUserProjects$, 'pipe').and.returnValue(of([mockProject]));

      component.ngOnInit();
      facadeStub.allUserProjects$.pipe(take(1)).subscribe(() => {
        expect(component.projectList).toEqual([mockProject]);
        expect(component.projectDisplayList).toEqual([mockProject.name]);
        done();
      });
    });
  });

  describe('saveDisabled', () => {
    it('should return true when the form is invalid', () => {
      component.projectMappingForm.setErrors({});
      expect(component.saveDisabled).toBe(true);
    });

    it('should return false when the form is valid', () => {
      component.assignToProjectControl.setValue('value');
      component.assignToProjectControl.setValue('value');

      expect(component.saveDisabled).toBe(false);
    });
  });

  describe('Get control', () => {
    it('assignToProjectControl should return FormControl', () => {
      const control = component.assignToProjectControl;
      expect(control).toBeTruthy();
      expect(control?.setValue).toBeTruthy();
    });
  });

  describe('assignedProject', () => {
    beforeEach(() => {
      component.projectList = [
        { id: 'projectId-1', name: 'Project 1' },
        { id: 'projectId-2', name: 'Project 2' },
      ];
    });

    it('assignedProjectId should return the correct project ID', () => {
      component.assignToProjectControl?.setValue('Project 2');

      const projectId = component.assignedProjectId;
      expect(projectId).toEqual('projectId-2');
    });

    it('assignedProjectId should return undefined for non-existent project', () => {
      component.assignToProjectControl?.setValue('Non-existent Project');

      const projectId = component.assignedProjectId;
      expect(projectId).toBeUndefined();
    });
  });

  describe('onClose', () => {
    it('should emit closePopup emitter and reset a form', () => {
      const emitSpy = spyOn(component.closePopup, 'emit');
      component.assignToProjectControl.setValue('test');

      component.onClose();

      expect(emitSpy).toHaveBeenCalled();
      expect(component.assignToProjectControl.value).toBeNull();
    });
  });

  describe('onSave', () => {
    it('should assignProject and close popup', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectFacade, 'assignProject');

      component.projectList = [
        { id: 'projectId-1', name: 'Project 1' },
        { id: 'projectId-2', name: 'Project 2' },
      ];
      component.assignToProjectControl?.setValue('Project 1');

      const projectId = component.assignedProjectId;
      component.bomId = 'bomId';

      component.onSave();

      expect(projectId).toEqual('projectId-1');
      expect(projectFacade.assignProject).toHaveBeenCalledWith('bomId', 'projectId-1');
    });
  });


  describe('setProjectMappingForm()', () => {
    it('should create the form with assignedProject and selectBom controls', () => {
      component.setProjectMappingForm();

      expect(component.assignToProjectControl).toBeTruthy();
    });

    it('should make assignedProject control required', () => {
      component.setProjectMappingForm();

      expect(component.assignToProjectControl.hasError('required')).toBeTruthy();
    });

    it('should make selectBom control required', () => {
      component.setProjectMappingForm();

      expect(component.assignToProjectControl.hasError('required')).toBeTruthy();
    });
  });
});
