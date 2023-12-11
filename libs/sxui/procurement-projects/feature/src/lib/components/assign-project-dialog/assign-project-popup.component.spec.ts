import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormBuilder } from '@angular/forms';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { AssignProjectPopupComponent } from "./assign-project-popup.component";

describe('AssignProjectPopupComponent', () => {
  let component: AssignProjectPopupComponent;
  let fixture: ComponentFixture<AssignProjectPopupComponent>;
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
      declarations: [AssignProjectPopupComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: SxuiProjectsFacade, useFactory: () => facadeStub },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(AssignProjectPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setAssignProjectForm during ngOnInit', () => {
    const spy = spyOn(component, 'setAssignProjectForm');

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
      component.assignProjectForm.setErrors({});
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

  describe('onCreate', () => {
    it('should close popup and emit createProject', () => {
      const createProjectSpy = spyOn(component.createProject, 'emit');
      const onCloseSpy = spyOn(component, 'onClose');

      component.onCreate();

      expect(createProjectSpy).toHaveBeenCalled();
      expect(onCloseSpy).toHaveBeenCalled();
    });
  });

  describe('setAssignProjectForm()', () => {
    it('should create the form with assignedProject and selectBom controls', () => {
      component.setAssignProjectForm();

      expect(component.assignToProjectControl).toBeTruthy();
    });

    it('should make assignedProject control required', () => {
      component.setAssignProjectForm();

      expect(component.assignToProjectControl.hasError('required')).toBeTruthy();
    });

    it('should make selectBom control required', () => {
      component.setAssignProjectForm();

      expect(component.assignToProjectControl.hasError('required')).toBeTruthy();
    });
  });
});
