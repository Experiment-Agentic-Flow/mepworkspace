import { getDebugNode } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ManageProjectComponent } from './manage-project.component';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { ProjectModel, ProjectStatus, SaveProjectConfig } from '@hcworkspace/hcui/projects/model';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockDirective, MockComponent } from 'ng-mocks';
import { EmailInputComponent } from 'libs/shared/ui/src/lib/components/email-input/email-input.component';

describe('ManageProjectComponent', () => {
  let component: ManageProjectComponent;
  let fixture: ComponentFixture<ManageProjectComponent>;

  const formBuilder: FormBuilder = new FormBuilder();
  beforeEach(async () => {
    const projectsFacadeStub = <any>{
      connectLicenseId$: of("LIC_123456"),
      projectStatus$: of(),
      selectedProjectUsers$: of([]),
      createProject(){},
      editProject(){},
      loadUsersForProject(){}
    };

    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      declarations: [ ManageProjectComponent, MockDirective(SpinnerDirective), MockComponent(EmailInputComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: FormBuilder, useFactory: () => formBuilder }
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageProjectComponent);
    component = fixture.componentInstance;
    component.projectData = <any>{ id: 'asdf1' };
    component.projectForm = <any>{reset(){}};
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
    it('should load user data for project and set edit values if isNewProject is false', () => {
      component.isNewProject = false;
      const editSpy = spyOn(component, 'setEditValues');
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const loadSpy = spyOn(projectsFacadeStub, 'loadUsersForProject');

      component.onShowing();
      fixture.detectChanges();

      expect(editSpy).toHaveBeenCalled();
      expect(loadSpy).toHaveBeenCalledWith('asdf1');
    });

    it('should not load user data or set edit values if isNewProject is true', () => {
      component.isNewProject = true;
      const editSpy = spyOn(component, 'setEditValues');
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const loadSpy = spyOn(projectsFacadeStub, 'loadUsersForProject');

      component.onShowing();
      fixture.detectChanges();

      expect(editSpy).not.toHaveBeenCalled();
      expect(loadSpy).not.toHaveBeenCalled();
    });
  });

  describe('setEditValues', () => {
    it('should set relevant form fields with projectData', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProjectUsers$ = of(<any>[{}]);
      fixture.detectChanges();

      const initFormValue = {
        id: "1234",
        projectName: "",
        projectDescription: "",
        startDate: "",
        endDate: "",
        projectUsers: [],        
      }
      component.projectForm.setValue(initFormValue);

      component.projectData = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate'
      } as ProjectModel;

      spyOn(component, 'getUsersForView').and.returnValue(<any>[{}]);

      
      component.setEditValues();
      fixture.detectChanges();

      expect(component.projectForm.value.id).toEqual('testId');
      expect(component.projectForm.value.projectName).toEqual('testName');
      expect(component.projectForm.value.projectDescription).toEqual('testDescription');
      expect(component.projectForm.value.startDate).toEqual('testStartDate');
      expect(component.projectForm.value.endDate).toEqual('testEndDate');
    });

    it('should set relevant form fields with nothing if projectData is undefined', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProjectUsers$ = of(<any>[{}]);
      fixture.detectChanges();

      const initFormValue = {
        id: "",
        projectName: "",
        projectDescription: "",
        startDate: "",
        endDate: "",
        projectUsers: []
      }
      component.projectForm.setValue(initFormValue);

      component.projectData = undefined;

      spyOn(component, 'getUsersForView').and.returnValue(<any>[{}]);

      component.setEditValues();
      fixture.detectChanges();

      expect(component.projectForm.value.id).toBeFalsy();
      expect(component.projectForm.value.projectName).toBeFalsy();
      expect(component.projectForm.value.projectDescription).toBeFalsy();
      expect(component.projectForm.value.startDate).toBeFalsy();
      expect(component.projectForm.value.endDate).toBeFalsy();
    });

    it('should use the connect project users to set selectedProjectUsers and projectUsers in the form data', () => {
      const expectedProjectUsers = <any>[
        { email: 'scoobydoo@aol.com', tiduuid: 'asdf1' },
        { email: 'willywonka@gmail.com', tiduuid: 'qwerty1' }
      ];
      const expectedEmails = ['scoobydoo@gmail.com','willywonka@gmail.com'];
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProjectUsers$ = of(expectedProjectUsers);
      fixture.detectChanges();

      const initFormValue = {
        id: "",
        projectName: "",
        projectDescription: "",
        startDate: "",
        endDate: "",
        projectUsers: []
      }
      component.projectForm.setValue(initFormValue);

      const getSpy = spyOn(component, 'getUsersForView').and.returnValue(expectedEmails);
      component.projectData = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate'
      } as ProjectModel;

      component.setEditValues();
      fixture.detectChanges();

      expect(getSpy).toHaveBeenCalledWith(expectedProjectUsers);
      expect(component.selectedProjectUsers).toEqual(expectedProjectUsers);
      expect(component.projectForm.value.projectUsers).toEqual(expectedEmails);
    });

    it('should use empty array if the connect project users value is falsy', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProjectUsers$ = of(undefined);
      fixture.detectChanges();

      const initFormValue = {
        id: "",
        projectName: "",
        projectDescription: "",
        startDate: "",
        endDate: "",
        projectUsers: []
      }
      component.projectForm.setValue(initFormValue);

      const getSpy = spyOn(component, 'getUsersForView').and.returnValue([]);
      component.projectData = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate'
      } as ProjectModel;

      component.setEditValues();
      fixture.detectChanges();

      expect(getSpy).toHaveBeenCalledWith([]);
      expect(component.selectedProjectUsers.length).toBe(0);
      expect(component.projectForm.value.projectUsers.length).toBe(0);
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
      it('should combine the project form data with the trimble connect license id and and then call createProject', () => {
        const mockProject = {
          id: "id",
          name: "new project",
          description: "test description",
          endDate: "12/02/2021",
          startDate: "1/02/2021",
          licenseId: "LIC_123456",
          currentUserRole: ""
        };
        const mockUsersToAdd = <any>[{email:"test@com", role: "ADMIN" }];
        component.isNewProject = true;
        component.emailInput = <any>{reset(){}}

        const getProjectSpy = spyOn(component, 'getProject').and.returnValue(mockProject);
        const addUserSpy = spyOn(component, 'getUsersToAdd').and.returnValue(mockUsersToAdd);
        spyOn(component, "closePopUp").and.returnValue();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        const createProjectSpy = spyOn(projectsFacade, 'createProject');
        projectsFacade.connectLicenseId$ = of("LIC_123456");
        fixture.detectChanges();

        const expectedSaveConfig: SaveProjectConfig = {
          project: mockProject,
          usersToAdd: mockUsersToAdd
        };

        component.projectForm = <any>{
          invalid: false,
          reset(){}
        };

        component.onSubmit({});

        expect(getProjectSpy).toHaveBeenCalledWith("LIC_123456");
        expect(addUserSpy).toHaveBeenCalledWith(true);
        expect(createProjectSpy).toHaveBeenCalledWith(expectedSaveConfig);
      });
    });

    describe('isNewProject is false', () => {
      it('should get the data from the project form then call editProject', () => {
        component.projectData = {
          id: 'testId',
          name: 'testName',
          description: 'testDescription',
          startDate: 'testStartDate',
          endDate: 'testEndDate',
          currentUserRole: "TEST_ADMIN"
        } as ProjectModel;
        
        const mockProject = {
          id: 'testId',
          name: 'testName',
          description: 'testDescription',
          startDate: 'testStartDate',
          endDate: 'testEndDate',
          licenseId: null
        };
        const mockUsersToAdd = <any>[{email:"test@com", role: "ADMIN" }];
        const mockUsersToRemove = <any>[{email:"test2@com", role: "ADMIN" }];
        component.isNewProject = false;

        const getProjectSpy = spyOn(component, 'getProject').and.returnValue(mockProject);
        const addUserSpy = spyOn(component, 'getUsersToAdd').and.returnValue(mockUsersToAdd);
        const removeUserSpy = spyOn(component, 'getUsersToRemove').and.returnValue(mockUsersToRemove);
        spyOn(component, "closePopUp").and.returnValue();


        const projectsFacade = TestBed.inject(ProjectsFacade);
        const editProjectSpy = spyOn(projectsFacade, 'editProject');

        const expectedSaveConfig: SaveProjectConfig = {
          project: mockProject,
          usersToAdd: mockUsersToAdd,
          usersToRemove: mockUsersToRemove,
          currentUserRole: "TEST_ADMIN"
        };

        component.projectForm = <any>{
          invalid: false,
          reset(){}
        };

        component.onSubmit({});

        expect(getProjectSpy).toHaveBeenCalledWith(null);
        expect(addUserSpy).toHaveBeenCalledWith(false);
        expect(removeUserSpy).toHaveBeenCalled();
        expect(editProjectSpy).toHaveBeenCalledWith(expectedSaveConfig);
      });
    });

    describe('handle submit result: project status success or error', () => {
      [ProjectStatus.CreateProjectSuccess, ProjectStatus.EditProjectSuccess].forEach(projStatus => {
        it(`should hide spinner, close popup, and set form submitted to true if project status is ${ProjectStatus[projStatus]}`, () => {
          spyOn(component, 'getProject');
          spyOn(component, 'getUsersToAdd');
          spyOn(component, 'getUsersToRemove')
          const closeSpy = spyOn(component, 'closePopUp');
          component.isNewProject = false;

          const projectsFacade = TestBed.inject(ProjectsFacade);
          spyOn(projectsFacade, 'editProject');
          projectsFacade.projectStatus$ = of(projStatus);
          fixture.detectChanges();

          component.projectForm = <any>{ invalid: false, reset(){} };
          component.isFormSubmitted = true;
          component.showSpinner = true;

          component.onSubmit({});

          expect(component.showSpinner).toEqual(false);
          expect(component.isFormSubmitted).toEqual(false);
          expect(closeSpy).toHaveBeenCalled();
        });
      });

      [ProjectStatus.CreateProjectFailed, ProjectStatus.EditProjectFailed].forEach(projStatus => {
        it(`should hide spinner but leave popup open and form status unsubmitted if project status is ${ProjectStatus[projStatus]}`, () => {
          spyOn(component, 'getProject');
          spyOn(component, 'getUsersToAdd');
          spyOn(component, 'getUsersToRemove')
          const closeSpy = spyOn(component, 'closePopUp');
          component.isNewProject = false;

          const projectsFacade = TestBed.inject(ProjectsFacade);
          spyOn(projectsFacade, 'editProject');
          projectsFacade.projectStatus$ = of(projStatus);
          fixture.detectChanges();

          component.projectForm = <any>{ invalid: false, reset(){} };
          component.isFormSubmitted = true;
          component.showSpinner = true;

          component.onSubmit({});

          expect(component.showSpinner).toEqual(false);
          expect(component.isFormSubmitted).toEqual(true);
          expect(closeSpy).not.toHaveBeenCalled();
        });
      });

      it(`should NOT hide spinner or close popup or set form submitted value if project status is not a sucess or failed status`, () => {
        spyOn(component, 'getProject');
        spyOn(component, 'getUsersToAdd');
        spyOn(component, 'getUsersToRemove')
        const closeSpy = spyOn(component, 'closePopUp');
        component.isNewProject = false;

        const projectsFacade = TestBed.inject(ProjectsFacade);
        spyOn(projectsFacade, 'editProject');
        projectsFacade.projectStatus$ = of(null);
        fixture.detectChanges();

        component.projectForm = <any>{ invalid: false, reset(){} };
        component.isFormSubmitted = true;
        component.showSpinner = true;

        component.onSubmit({});

        expect(component.showSpinner).toEqual(true);
        expect(component.isFormSubmitted).toEqual(true);
        expect(closeSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('closePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      component.projectForm = <any>{reset: function(){}};
      component.emailInput = <any>{reset(){}};
      component.selectedProjectUsers = <any>['blah@aol.com'];

      spyOn(component.emailInput,'reset');
      spyOn(component.close, 'emit');
      spyOn(component.projectForm, 'reset');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalled();
      expect(component.projectForm.reset).toHaveBeenCalled();
      expect(component.emailInput.reset).toHaveBeenCalled();
      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should be called when the popup is hidden', () => {
      component.projectForm = <any>{reset: function(){}};
      component.emailInput = <any>{reset(){}};
      component.selectedProjectUsers = <any>['blah@aol.com'];

      spyOn(component.emailInput,'reset');
      spyOn(component.close, 'emit');
      spyOn(component, 'closePopUp');
      spyOn(component, 'onShown');

      fixture.detectChanges();

      // Act
      const manageProjectsPopup = fixture.debugElement.nativeElement.querySelector("[id='projectPopup']");
      manageProjectsPopup.dispatchEvent(new Event('onShown'));
      manageProjectsPopup.dispatchEvent(new Event('onHidden'));
      fixture.detectChanges();

      // Assert
      const manageProjects = fixture.debugElement.query(By.css('#projectPopupContent'));
      expect(manageProjects).toBeFalsy();
      expect(component.closePopUp).toHaveBeenCalled();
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
        }
      }

      const project = component.getProject("LIC_1234")

      expect(project).toEqual({
        id: "123456",
        name: "Test Project",
        description: "Test Description",
        endDate: "12/02/2021",
        startDate: "1/02/2021",
        licenseId: "LIC_1234"
      });
    });

    it('should set the currentUserRole to the value in the ProjectData', () => {
      component.projectData = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: "TEST_ADMIN"
      } as ProjectModel;

      component.projectForm = <any>{
        reset(){},
        value: {
          id: "123456",
          projectName: "Test Project",
          projectDescription: "Test Description",
          endDate: "12/02/2021",
          startDate: "1/02/2021",
        }
      }

      const project = component.getProject("LIC_1234")

      expect(project).toEqual({
        id: "123456",
        name: "Test Project",
        description: "Test Description",
        endDate: "12/02/2021",
        startDate: "1/02/2021",
        licenseId: "LIC_1234"
      });
    });

    it('should return a project with the startDate set to undefined if the end date is before the start date', () => {
      const startDate = new Date(2021,8,12);
      const endDate = new Date(2021,6,12);

      component.projectForm = <any>{
        reset(){},
        value: {
          id: "123456",
          projectName: "Test Project",
          projectDescription: "Test Description",
          endDate: endDate,
          startDate: startDate,
        }
      }

      const project = component.getProject("LIC_1234")

      expect(project).toEqual({
        id: "123456",
        name: "Test Project",
        description: "Test Description",
        endDate: endDate,
        startDate: undefined,
        licenseId: "LIC_1234"
      });
    });
  });

  describe('getUsersForView()', () => {
    it('should return an empty array if users list is empty', () => {
      const users = component.getUsersForView([]);

      expect(users).toEqual([]);
    });

    it('should generate a list of emails using the provided project users, excluding the current user and deleted users', () => {
      component.currentUserId = 'abc42';
      const mockUsers = <any>[
        { email: 'wallE@aol.com', tiduuid: 'abc42', status: 'ACTIVE' },
        { email: 'hal9000@aol.com', tiduuid: 'asdf1', status: 'REMOVED' },
        { email: 'bender@aol.com', tiduuid: 'asdf2', status: 'ACTIVE' },
        { email: 'r2d2@aol.com', tiduuid: 'asdf3', status: 'ACTIVE' },
      ]
      const users = component.getUsersForView(mockUsers);

      expect(users.length).toEqual(2);
      expect(users.includes('r2d2@aol.com')).toBeTruthy();
      expect(users.includes('bender@aol.com')).toBeTruthy();
    });
  });

  describe('getUsersToAdd()', () => {
    [undefined, { emails: undefined }, { emails: [] }].forEach(formUsersValue => {
      it(`should return an empty array if form user list is '${formUsersValue}'`, () => {
        component.projectForm.value.projectUsers = formUsersValue;

        const result = component.getUsersToAdd(true);

        expect(result).toEqual([]);
      });
    });

    it('should return all users added in the form when creating a new project', () => {
      const mockFormData = {
        id: [],
        projectName: [''],
        projectDescription: [],
        startDate: [],
        endDate: [],
        projectUsers: { emails: ['number5@aol.com','sonny@aol.com'] }
      }
      component.projectForm.setValue(mockFormData);

      const expected = <any>[
        { email: 'number5@aol.com', role: 'ADMIN' },
        { email: 'sonny@aol.com', role: 'ADMIN' }
      ];

      const result = component.getUsersToAdd(true);

      expect(result).toEqual(expected);
    });

    it('should return the newly added users, and the re-added users, when editing a new project', () => {
      const mockSelectedProjectUsers = <any>[
        { email: 'wallE@aol.com', tiduuid: 'abc42', status: 'ACTIVE' },
        { email: 'hal9000@aol.com', tiduuid: 'asdf1', status: 'ACTIVE' },
        { email: 'bender@aol.com', tiduuid: 'asdf2', status: 'PENDING' },
        { email: 'r2d2@aol.com', tiduuid: 'asdf3', status: 'ACTIVE' },
        { email: 'number5@aol.com', tiduuid: 'asdf4', status: 'ACTIVE' },
        { email: 'GurenLagann@aol.com', tiduuid: 'asdf5', status: 'REMOVED' },
      ];
      component.selectedProjectUsers = mockSelectedProjectUsers;

      const mockFormData = {
        id: [],
        projectName: [''],
        projectDescription: [],
        startDate: [],
        endDate: [],
        projectUsers: { emails: ['sonny@aol.com', 'gurenlagann@aol.com'] }
      }
      component.projectForm.setValue(mockFormData);

      const expected = <any>[
        { email: 'sonny@aol.com', role: 'ADMIN' }, // new
        { email: 'gurenlagann@aol.com', role: 'ADMIN' } // re-added
      ];

      const result = component.getUsersToAdd(false);

      expect(result).toEqual(expected);
    });
  });

  describe('getUsersToRemove()', () => {
    [undefined, { emails: undefined }, { emails: [] }].forEach(formUsersValue => {
      it(`should return an empty array if form user list is '${formUsersValue}'`, () => {
        component.projectForm.value.projectUsers = formUsersValue;

        const result = component.getUsersToRemove();

        expect(result).toEqual([]);
      });
    });

    it('should return users that were removed during form edit, excluding the current user and previously removed users', () => {
      const mockSelectedProjectUsers = <any>[
        { email: 'wallE@aol.com', tiduuid: 'abc42', id: 'abc420', status: 'ACTIVE' }, // current user, should not attempt removal
        { email: 'hal9000@aol.com', tiduuid: 'asdf1', id: 'asdf10', status: 'ACTIVE' }, // should remain
        { email: 'bender@aol.com', tiduuid: 'asdf2', id: 'asdf20', status: 'PENDING' }, // should remain
        { email: 'r2d2@aol.com', tiduuid: 'asdf3', id: 'asdf30', status: 'ACTIVE' }, // should be removed
        { email: 'number5@aol.com', tiduuid: 'asdf4', id: 'asdf40', status: 'REMOVED' }, // already removed, should not attempt removal
        { email: 'GurenLagann@aol.com', tiduuid: 'asdf5', id: 'asdf50', status: 'ACTIVE' }, // should be removed
      ];
      component.selectedProjectUsers = mockSelectedProjectUsers;

      const mockFormData = {
        id: [],
        projectName: [''],
        projectDescription: [],
        startDate: [],
        endDate: [],
        projectUsers: { emails: ['hal9000@aol.com', 'bender@aol.com'] }
      }
      component.projectForm.setValue(mockFormData);
      component.currentUserId = 'abc42';

      const expected = <any>[
        { id: 'asdf30', email: 'r2d2@aol.com' },
        { id: 'asdf50', email: 'GurenLagann@aol.com' }
      ];

      const result = component.getUsersToRemove();

      expect(result).toEqual(expected);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const subSpy = spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(subSpy).toHaveBeenCalled();
    });
  });

});
