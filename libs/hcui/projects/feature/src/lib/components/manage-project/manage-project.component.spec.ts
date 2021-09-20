import { getDebugNode } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ManageProjectComponent } from './manage-project.component';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { ProjectModel, ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockDirective, MockComponent } from 'ng-mocks';
import { EmailInputComponent } from 'libs/shared/ui/src/lib/components/email-input/email-input.component';

describe('ManageProjectComponent', () => {
  let component: ManageProjectComponent;
  let fixture: ComponentFixture<ManageProjectComponent>;

  const projectsFacadeStub = <any>{
    connectLicenseId$: of("LIC_123456"),
    projectStatus$: of(),
    createProject(){},
    editProject(){}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      declarations: [ ManageProjectComponent, MockDirective(SpinnerDirective), MockComponent(EmailInputComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageProjectComponent);
    component = fixture.componentInstance;
    component.projectForm = <any>{reset: function(){}};
    component.isTrialUser = true;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });



  describe('onShown()', () => {
    it('should (re)set project form submitted status to false', () => {
      component.projectNameInput = { nativeElement: { focus(){} } };
      component.isFormSubmitted = true;

      component.onShown();

      expect(component.isFormSubmitted).toEqual(false);
    });

    it('should focus on projectNameInput nativeElement', () => {
      component.isPopUpVisible = true;
      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#projectName');
      element.focus = jasmine.createSpy('focus');

      fixture.componentInstance.onShown();

      expect(element.focus).toHaveBeenCalled();
    });
  });

  describe('onShowing()', () => {
    it('should set edit values if isNewProject is false', () => {
      component.isNewProject = false;
      const editSpy = spyOn(component, 'setEditValues');

      component.onShowing();
      fixture.detectChanges();

      expect(editSpy).toHaveBeenCalled();
    });

    it('should not set edit values if isNewProject is true', () => {
      component.isNewProject = true;
      const editSpy = spyOn(component, 'setEditValues');

      component.onShowing();
      fixture.detectChanges();

      expect(editSpy).not.toHaveBeenCalled();
    });
  });

  describe('setEditValues', () => {
    it('should set relevant form fields with projectData', () => {
      component.projectData = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate'
      } as ProjectModel;

      component.setEditValues();

      expect(component.projectForm.value.id).toEqual('testId');
    });
  });

  describe('invalidProjectName()', () => {
    [
      { invalid: true, formSubmitted: true, expected: true },
      { invalid: true, formSubmitted: false, expected: false },
      { invalid: false, formSubmitted: true, expected: false },
      { invalid: false, formSubmitted: false, expected: false }
    ]
    .forEach(({ invalid, formSubmitted, expected }) => {
      it(`should return ${expected} when 'invalid' is ${invalid} and 'isFormSubmitted' is ${formSubmitted}`, () => {
        component.isFormSubmitted = formSubmitted;
        component.projectForm = <any>{ get(){} };
        const mockControl = <any>{ invalid: invalid };
        const getSpy = spyOn(component.projectForm, 'get').and.returnValue(mockControl);

        const result = component.invalidProjectName();

        expect(result).toBe(expected);
        expect(getSpy).toHaveBeenCalledWith('projectName');
      });
    });
  });

  describe('whitespaceValidator()', () => {
    [
      { control: null, expected: { whitespace: true } },
      { control: { value: null }, expected: { whitespace: true } },
      { control: { value: '   ' }, expected: { whitespace: true } },
      { control: { value: '' }, expected: { whitespace: true } }
    ]
    .forEach(({ control, expected }) => {
      it(`should return an error when project name is falsy or whitespace`, () => {
        const mockControl = <any>control;
        const result = component.whitespaceValidator(mockControl);
        expect(result).toEqual(expected);
      });
    });

    [
      { control: { value: 'asdf' }, expected: null },
      { control: { value: '   asdf    qwerty    ' }, expected: null }
    ]
    .forEach(({ control, expected }) => {
      it(`should return null when project name is valid`, () => {
        const mockControl = <any>control;
        const result = component.whitespaceValidator(mockControl);
        expect(result).toBe(expected);
      });
    });
  });

  describe('onSubmit()', () => {
    it('should be called when create button is clicked', () => {
      const submitSpy = spyOn(component, 'onSubmit');
      component.projectForm.setErrors({ whitespace: true });
      component.isPopUpVisible = true;
      fixture.detectChanges();

      const debugElement = fixture.debugElement.query(By.css('#btnCreateProject'));
      debugElement.nativeElement.click(new Event('click'));

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should be called on enter key', () => {
      const submitSpy = spyOn(component, 'onSubmit');
      component.projectForm.setErrors({ whitespace: true });
      component.isPopUpVisible = true;
      fixture.detectChanges();

      const debugForm = fixture.debugElement.query(By.css('#projectForm'));
      const nativeForm = debugForm.nativeElement;
      const enterKeySubmit = new KeyboardEvent('submit', { key: "Enter", code: '13' });
      nativeForm.dispatchEvent(enterKeySubmit);

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should set form submitted status to true if the form is invalid', () => {
      component.projectForm = <any>{ invalid: true };
      component.isFormSubmitted = false;
      spyOn(component, "closePopUp");
      spyOn(component, "getProject");

      component.onSubmit({});

      expect(component.isFormSubmitted).toEqual(true);
    });

    describe('isNewProject is true', () => {

      beforeEach(() => {
        component.isNewProject = true;
        component.emailInput = <any>{reset(){}}
      });

      it('should set the license id on the project to create, to the connectLicenseId and the other values from the project form and then call createProject', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        const createProjectSpy = spyOn(projectsFacade, "createProject");

        component.projectForm = <any>{
          invalid: false,
          value: {
            id: "id",
            projectName: "new project",
            projectDescription: "test description",
            endDate: "12/02/2021",
            startDate: "1/02/2021",
            projectUsers: {emails:["test@com"]}
          },
          reset(){}
        };
        component.isFormSubmitted = true;
        spyOn(component, "closePopUp").and.returnValue();

        component.onSubmit({});

        expect(createProjectSpy).toHaveBeenCalledWith({
          id: "id",
          name: "new project",
          licenseId: "LIC_123456",
          description: "test description",
          endDate: "12/02/2021",
          startDate: "1/02/2021",
          users: [{email:"test@com", role: "ADMIN" }]
        });
      });

      it('should set the startDate to undefined if the endDate is before the start date on the project to create, to the connectLicenseId and the other values from the project form and then call createProject', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        const createProjectSpy = spyOn(projectsFacade, "createProject");

        const startDate = new Date(2021,8,12);
        const endDate = new Date(2021,6,12);

        component.projectForm = <any>{
          invalid: false,
          value: {
            id: "id",
            projectName: "new project",
            projectDescription: "test description",
            endDate: endDate,
            startDate: startDate,
            projectUsers: {emails:["test@com"]}
          },
          reset(){}
        };
        component.isFormSubmitted = true;

        component.onSubmit({});

        expect(createProjectSpy).toHaveBeenCalledWith({
          id: "id",
          name: "new project",
          licenseId: "LIC_123456",
          description: "test description",
          endDate: endDate,
          startDate: undefined,
          users: [{email:"test@com", role: "ADMIN" }]
        });
      });


      it('should set showSpinner to false and set form submitted status to false and call closePopup if the form is valid and projectStatus is returned as CreateProjectSuccess', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        spyOn(component, "getProject");
        projectsFacade.projectStatus$ = of(ProjectStatus.CreateProjectSuccess);

        component.projectForm = <any>{ invalid: false,reset(){} };
        component.isFormSubmitted = true;
        spyOn(component, "closePopUp").and.returnValue();
        component.showSpinner = true;

        component.onSubmit({});

        expect(component.showSpinner).toEqual(false);
        expect(component.isFormSubmitted).toEqual(false);
        expect(component.closePopUp).toHaveBeenCalled();
      });

      it('should not set showSpinner to false and set form submitted status to false and call closePopup if the form is valid and projectStatus is returned as undefined', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        spyOn(component, "getProject");
        projectsFacade.projectStatus$ = of(undefined);

        component.projectForm = <any>{ invalid: false,reset(){} };
        component.isFormSubmitted = true;
        spyOn(component, "closePopUp").and.returnValue();
        component.showSpinner = true;

        component.onSubmit({});

        expect(component.showSpinner).toEqual(true);
        expect(component.isFormSubmitted).toEqual(true);
        expect(component.closePopUp).not.toHaveBeenCalled();
      });

      it('should set showSpinner to false but not set form submitted status to false and call closePopup if the form is valid and projectStatus is returned as CreateProjectFailed', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        spyOn(component, "getProject");
        projectsFacade.projectStatus$ = of(ProjectStatus.CreateProjectFailed);

        component.projectForm = <any>{ invalid: false ,reset(){}};
        component.isFormSubmitted = true;
        spyOn(component, "closePopUp").and.returnValue();
        component.showSpinner = true;

        component.onSubmit({});

        expect(component.showSpinner).toEqual(false);
        expect(component.isFormSubmitted).toEqual(true);
        expect(component.closePopUp).not.toHaveBeenCalled();
      });
    });

    describe('isNewProject is false', () => {
      beforeEach(() => {
        component.isNewProject = false;
      });

      it('should get the data from the project form then call editProject', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        const editProjectSpy = spyOn(projectsFacade, "editProject");
        spyOn(component, "closePopUp").and.returnValue();
        component.projectForm = <any>{
          invalid: false,
          value: {
            id: "id",
            projectName: "new project",
            projectDescription: "test description",
            endDate: "12/02/2021",
            startDate: "1/02/2021",
            projectUsers: {emails:["test@com"]}
          },
          reset(){}
        };
        component.isFormSubmitted = true;

        component.onSubmit({});

        expect(editProjectSpy).toHaveBeenCalledWith({
          id: "id",
          name: "new project",
          description: "test description",
          endDate: "12/02/2021",
          startDate: "1/02/2021",
          licenseId: null,
          users: [{email:"test@com", role: "ADMIN" }]
        });
      });

      it('should set showSpinner to false and set form submitted status to false and call closePopup if the form is valid and editProjectStatus is returned as EditProjectSuccess', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        spyOn(component, "getProject");
        projectsFacade.projectStatus$ = of(ProjectStatus.EditProjectSuccess);

        component.projectForm = <any>{ invalid: false, reset(){} };
        component.isFormSubmitted = true;
        component.showSpinner = true;
        spyOn(component, "closePopUp").and.returnValue();

        component.onSubmit({});

        expect(component.showSpinner).toEqual(false);
        expect(component.isFormSubmitted).toEqual(false);
        expect(component.closePopUp).toHaveBeenCalled();
      });

      it('should set showSpinner to false but not set form submitted status to false and call closePopup if the form is valid and editProjectStatus is returned as EditProjectFailed', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        spyOn(component, "getProject");
        projectsFacade.projectStatus$ = of(ProjectStatus.EditProjectFailed);

        component.projectForm = <any>{ invalid: false, reset(){} };
        component.isFormSubmitted = true;

        spyOn(component, "closePopUp").and.returnValue();

        component.showSpinner = true;
        component.onSubmit({});

        expect(component.showSpinner).toEqual(false);
        expect(component.isFormSubmitted).toEqual(true);
        expect(component.closePopUp).not.toHaveBeenCalled();
      });
    });
  });

  describe('closePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      component.projectForm = <any>{reset: function(){}};
      component.emailInput = <any>{reset(){}};

      spyOn(component.emailInput,'reset');
      spyOn(component.close, 'emit');
      spyOn(component.projectForm, 'reset');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalled();
      expect(component.projectForm.reset).toHaveBeenCalled();
      expect(component.emailInput.reset).toHaveBeenCalled();
    });

    it('closePopup should emit and reset form even if emailInput is undefined', () => {
      component.projectForm = <any>{reset: function(){}};
      component.emailInput = undefined;

      spyOn(component.close, 'emit');
      spyOn(component.projectForm, 'reset');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalled();
      expect(component.projectForm.reset).toHaveBeenCalled();
    });
  });

  describe('getProject()', () => {
    it('should return a project based on the project form values and the licenseId passed in', () => {
      component.projectForm = <any>{
        reset(){},
        value: {
          id: "123456",
          projectName: "Test Project",
          projectDescription: "Test Description",
          endDate: "12/02/2021",
          startDate: "1/02/2021",
          projectUsers: {emails:["test@com"]}
        }
      }
      const getUsersSpy = spyOn(component, 'getUsers').and.returnValue( [{email:"test@com", role: "ADMIN" }]);

      const project = component.getProject("LIC_1234")

      expect(getUsersSpy).toHaveBeenCalled();

      expect(project).toEqual({
        id: "123456",
        name: "Test Project",
        description: "Test Description",
        endDate: "12/02/2021",
        startDate: "1/02/2021",
        licenseId: "LIC_1234",
        users: [{email:"test@com", role: "ADMIN" }]
      });
    });

    it('should set users to undefined if projectUsers is null', () => {
      component.projectForm = <any>{
        reset(){},
        value: {
          id: "123456",
          projectName: "Test Project",
          projectDescription: "Test Description",
          endDate: "12/02/2021",
          startDate: "1/02/2021",
          projectUsers: null
        }
      }
      const getUsersSpy = spyOn(component, 'getUsers');

      const project = component.getProject("LIC_1234")

      expect(getUsersSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe('getUsers', () => {
    it('should return an empty array if users list is undefined', () => {
      const users = component.getUsers(null);

      expect(users).toEqual([]);
    });

    it('should return an empty array if users list is empty', () => {
      const users = component.getUsers([]);

      expect(users).toEqual([]);
    });

    it('should return a list of user objects and set the role to Admin if an array of string emails is passed in ', () => {
      const users = component.getUsers(["test@com", "test2@com"]);

      expect(users).toEqual([{email:"test@com", role: "ADMIN" }, {email:"test2@com", role: "ADMIN" }]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should set alive to false', () => {
     component.alive = true;

     component.ngOnDestroy()

     expect(component.alive).toEqual(false);
    });
  });

});
