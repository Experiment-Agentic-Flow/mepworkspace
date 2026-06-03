import { provideZoneChangeDetection, SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { By } from '@angular/platform-browser';
import { EmailInputComponent } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import {
  AddressRequest,
  AddressResponse,
  Project,
  ProjectModel,
  ProjectStatus,
  ProjectUserRole,
  SaveProjectConfig,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { CivicAddressComponent } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Action } from '@ngrx/store';
import { DxDateBoxComponent } from 'devextreme-angular';
import { DxiToolbarItemComponent } from 'devextreme-angular/ui/nested';
import { DxiPopupToolbarItemComponent } from 'devextreme-angular/ui/popup';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageProjectService } from '../../services/manage-project.service';
import { ManageProjectComponent } from './manage-project.component';

validateDevExtremeLicense();

describe('ManageProjectComponent', () => {
  let component: ManageProjectComponent;
  let fixture: ComponentFixture<ManageProjectComponent>;

  let projectsFacade: ProjectsFacade;
  let manageProjectService: ManageProjectService;
  let projectForm: FormGroup;
  let stateService: StateService;

  beforeEach(async () => {
    projectsFacade = MockService(ProjectsFacade, {
      address$: EMPTY,
      connectLicenseId$: of('LIC_123456'),
      projectStatus$: of(undefined),
      selectedProjectUsers$: of([]),
      selectedProject$: of({ id: 'test' } as Project),
      isCreatedAddressSuccess$: EMPTY,
      isCreatedAddressFailure$: EMPTY,
      isCreateProjectSuccess$: EMPTY,
      isCreateProjectFailure$: EMPTY,
      selectedProjectId$: EMPTY,
    });

    const formBuilder = new FormBuilder();

    manageProjectService = MockService(ManageProjectService);
    projectForm = new FormBuilder().group({
      id: [],
      projectName: [],
      projectDescription: [],
      startDate: [],
      endDate: [],
      projectUsers: [],
    });
    jest.spyOn(projectForm, 'reset');
    jest.spyOn(manageProjectService, 'createProjectForm').mockImplementation(() => projectForm);
    jest.spyOn(manageProjectService, 'getProjectForm').mockImplementation(() => projectForm);
    jest.spyOn(manageProjectService, 'patchFormValue');

    stateService = MockService(StateService, {
      userId$: of('userId'),
      isProjectAddressVisible$: EMPTY,
    });

    const toastServiceStub: ToastService = <any>{
      error() {},
      success() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        MockComponent(DxiPopupToolbarItemComponent),
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(MatTabsModule),
      ],
      declarations: [
        ManageProjectComponent,
        MockDirective(SpinnerDirective),
        MockComponent(EmailInputComponent),
        MockComponent(CivicAddressComponent),
        MockComponent(DxiToolbarItemComponent),
        MockComponent(DxDateBoxComponent),
      ],
      providers: [
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: FormBuilder, useValue: formBuilder },
        { provide: ManageProjectService, useValue: manageProjectService },
        { provide: StateService, useValue: stateService },
        { provide: ToastService, useValue: toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent(beforeDetectChanges?: () => void) {
    fixture = TestBed.createComponent(ManageProjectComponent);
    component = fixture.componentInstance;
    beforeDetectChanges?.();
    fixture.detectChanges();
  }

  describe('ngOnInit()', () => {
    it('should create the project form', () => {
      createComponent();
      expect(component.projectForm).toBe(projectForm);
    });

    it('should set the selected project', () => {
      const project = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: 'TEST_ADMIN',
      } as Project;
      projectsFacade.selectedProject$ = of(project);

      createComponent(() => {
        component.isNewProject = true;
      });

      expect(component.selectedProject).toEqual(project);
    });

    [true, false].forEach((value) => {
      it('should set the isProjectAddressVisible from state', () => {
        stateService.isProjectAddressVisible$ = of(value);

        createComponent();

        expect(component.isProjectAddressVisible).toEqual(value);
      });
    });

    it('should set the selected project and set edit values if it is not a new project', () => {
      const project = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: 'TEST_ADMIN',
      } as Project;
      projectsFacade.selectedProject$ = of(project);

      createComponent(() => {
        jest.spyOn(component, 'setEditValues');
      });

      expect(component.selectedProject).toEqual(project);
      expect(component.setEditValues).toHaveBeenCalled();
    });

    it('should set the selected project users but not update the form is it is a new project', () => {
      projectsFacade.selectedProjectUsers$ = of([{ company: { id: 'test' } }]);

      createComponent(() => {
        component.isNewProject = true;
        jest.spyOn(component, 'setEditValues');
      });

      expect(component.selectedProjectUsers).toEqual([{ company: { id: 'test' } }]);
      expect(component.setEditValues).not.toHaveBeenCalled();
    });

    it('should set the selected project users and update the form if it is not a new project', () => {
      projectsFacade.selectedProjectUsers$ = of([{ company: { id: 'test' } }]);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      component.isNewProject = false;
      const setEditValuesSpy = jest.spyOn(component, 'setEditValues');
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([{ company: { id: 'test' } }]);
      expect(setEditValuesSpy).toHaveBeenCalled();
    });

    it('should set the selected project users to an empty array when users are undefined in state', () => {
      projectsFacade.selectedProjectUsers$ = of(undefined);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should set current user id from state', () => {
      stateService.userId$ = of('userId');
      createComponent();
      expect(component.currentUserId).toEqual('userId');
    });

    it('should populate tabs array', () => {
      createComponent(() => {
        component.ngOnChanges({ isPopUpVisible: { currentValue: false } as SimpleChange });
      });
      component.onShowing();
      expect(component.tabs.length).toEqual(2);
    });
  });

  describe('onShown()', () => {
    it('should (re)set project form submitted status to false', () => {
      createComponent();
      component.projectNameInput = {
        nativeElement: {
          focus() {},
        },
      };
      component.isFormSubmitted = true;

      component.onShown();

      expect(component.isFormSubmitted).toEqual(false);
    });

    it('should focus on projectNameInput nativeElement', () => {
      createComponent(() => {
        component.ngOnChanges({ isPopUpVisible: { currentValue: false } as SimpleChange });
        component.onShowing();
        component.isPopUpVisible = true;
      });
      jest.spyOn(component.projectNameInput.nativeElement, 'focus');

      fixture.componentInstance.onShown();

      expect(component.projectNameInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges()', () => {
    describe('when isPopUpVisible is true', () => {
      describe('if isNewProject is false', () => {
        it('should load user data for project and set edit values', () => {
          const projectsFacadeSpy = jest.spyOn(projectsFacade, 'loadUsersForProject');
          projectsFacade.selectedProject$ = of({ id: 'test' } as Project);

          createComponent(() => {
            jest.spyOn(component, 'setEditValues');
          });
          component.ngOnChanges({ isPopUpVisible: { currentValue: true } as SimpleChange });

          expect(component.setEditValues).toHaveBeenCalled();
          expect(projectsFacadeSpy).toHaveBeenCalledWith('test');
        });

        it('should load the address information when the isProjectAddressVisible flag is true', () => {
          const projectsFacadeSpy = jest.spyOn(projectsFacade, 'loadUsersForProject');
          projectsFacade.selectedProject$ = of({ id: 'test' } as Project);
          const address = {
            address: {
              address1: 'address',
              address2: 'address2',
              city: 'city',
              country: 'country',
            },
          } as AddressResponse;
          projectsFacade.address$ = of(address);

          createComponent(() => {
            component.isProjectAddressVisible = true;
          });
          component.ngOnChanges({ isPopUpVisible: { currentValue: true } as SimpleChange });

          expect(projectsFacadeSpy).toHaveBeenCalledWith('test');
        });
      });

      describe('if isNewProject is true', () => {
        it('should not load user data or set edit values', () => {
          const projectsFacadeSpy = jest.spyOn(projectsFacade, 'loadUsersForProject');
          createComponent(() => {
            component.isNewProject = true;
            component.emailInput = {
              reset() {},
            } as EmailInputComponent;
            jest.spyOn(component, 'setEditValues');
          });

          component.ngOnChanges({ isPopUpVisible: { currentValue: true } as SimpleChange });

          expect(component.setEditValues).not.toHaveBeenCalled();
          expect(projectsFacadeSpy).not.toHaveBeenCalled();
        });

        it('should call clearForm', () => {
          createComponent(() => {
            component.isNewProject = true;
            component.emailInput = {
              reset() {},
            } as EmailInputComponent;
            jest.spyOn(component, 'clearForm');
          });

          component.ngOnChanges({ isPopUpVisible: { currentValue: true } as SimpleChange });

          expect(component.clearForm).toHaveBeenCalled();
          expect(component.projectForm.value.projectName).toBeFalsy();
        });

        it('should call clearForm and set new project name if input is set', () => {
          createComponent(() => {
            component.isNewProject = true;
            component.newProjectName = 'My New Project';
            component.emailInput = {
              reset() {},
            } as EmailInputComponent;
            jest.spyOn(component, 'clearForm');
          });

          component.ngOnChanges({ isPopUpVisible: { currentValue: true } as SimpleChange });

          expect(component.clearForm).toHaveBeenCalled();
          expect(component.projectForm.value.projectName).toBe('My New Project');
        });
      });
    });

    describe('when PopupVisible is false', () => {
      it('should reset which tabs is active', () => {
        createComponent(() => {
          component.tabs = [{ active: false }, { active: true }];
        });

        component.ngOnChanges({ isPopUpVisible: { currentValue: false } as SimpleChange });

        expect(component.tabs[0].active).toEqual(true);
        expect(component.tabs[1].active).toEqual(false);
      });
    });
  });

  describe('clearForm', () => {
    it('should reset projectForm', () => {
      createComponent();
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;

      component.clearForm();
      fixture.detectChanges();

      expect(component.projectForm.reset).toHaveBeenCalled();
    });

    it('should reset addressForm and tabIndex', () => {
      createComponent();
      component.isProjectAddressVisible = true;
      component.civicAddressComponent = {
        civicAddressForm: {
          reset() {},
        } as FormGroup,
      } as CivicAddressComponent;
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;

      component.clearForm();
      fixture.detectChanges();

      expect(component.projectForm.reset).toHaveBeenCalled();
      expect(component.selectedTab).toEqual(0);
    });

    it('should reset emailInput', () => {
      createComponent();
      const mockEmailInputComponent = { reset: jest.fn() } as Partial<EmailInputComponent>;
      component.emailInput = mockEmailInputComponent as EmailInputComponent;

      component.clearForm();
      fixture.detectChanges();

      expect(component.emailInput.reset).toHaveBeenCalled();
    });

    it('should clear selectedProjectUsers', () => {
      createComponent();
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;
      component.selectedProjectUsers = [
        { company: { id: 'a' } as UserDetailsResponse },
        { company: { id: 'b' } as UserDetailsResponse },
      ] as UserDetailsResponse[];

      component.clearForm();
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should not throw an exception if clearForm is called and emailInput is not defined', () => {
      createComponent();
      component.emailInput = undefined;
      component.selectedProjectUsers = [
        { company: { id: 'a' } as UserDetailsResponse },
        { company: { id: 'b' } as UserDetailsResponse },
      ] as UserDetailsResponse[];

      expect(() => {
        component.clearForm();
        fixture.detectChanges();
      }).not.toThrow();
    });
  });

  describe('setEditValues', () => {
    it('should get users for view and patch the form values', () => {
      createComponent();
      const getUsersForViewSpy = jest.spyOn(component, 'getUsersForView').mockReturnValue([] as string[]);

      component.setEditValues();

      expect(manageProjectService.patchFormValue).toHaveBeenCalled();
      expect(getUsersForViewSpy).toHaveBeenCalled();
    });
  });

  describe('onStartDateChanged', () => {
    it('should call updateValueAndValidity for endDate when startDate is changed', () => {
      createComponent();
      const spy = jest.spyOn(component.projectForm.controls['endDate'], 'updateValueAndValidity');

      component.onStartDateChanged();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('Project name validation', () => {
    [
      { invalid: true, formSubmitted: true, expected: true },
      { invalid: true, formSubmitted: false, expected: false },
      { invalid: false, formSubmitted: true, expected: false },
      { invalid: false, formSubmitted: false, expected: false },
    ].forEach(({ invalid, formSubmitted, expected }) => {
      it(`should return ${expected} when 'invalid' is ${invalid} and 'isFormSubmitted' is ${formSubmitted}`, () => {
        createComponent();
        component.isFormSubmitted = formSubmitted;
        const mockControl = { invalid: invalid } as FormGroup;
        const getSpy = jest.spyOn(component.projectForm, 'get').mockReturnValue(mockControl);

        const isInvalidProjectName = component.projectForm.get('projectName').invalid && component.isFormSubmitted;

        expect(isInvalidProjectName).toBe(expected);
        expect(getSpy).toHaveBeenCalledWith('projectName');
      });
    });
  });

  describe('onUpdateEvent', () => {
    it('should update the address with the information from addressForm', () => {
      const projectsFacadeSpy = jest.spyOn(projectsFacade, 'updateAddress');
      createComponent();
      component.selectedProject.id = 'id';
      component.addressUuid = 'address-id';
      component.isProjectAddressVisible = true;
      component.civicAddressComponent = {
        civicAddressForm: {
          valid: true,
          value: {
            address1: 'address1',
            address2: 'address2',
            city: 'city',
            country: 'country',
            stateProvince: 'stateProvince',
            postalCode: 'postalCode',
          },
        } as FormGroup,
      } as CivicAddressComponent;

      component.onUpdateEvent();

      const expected = {
        address1: 'address1',
        address2: 'address2',
        city: 'city',
        country: 'country',
        stateProvince: 'stateProvince',
        postalCode: 'postalCode',
      } as AddressRequest;
      expect(projectsFacadeSpy).toHaveBeenCalledWith('address-id', expected, 'id');
    });

    it('should change tab to civicAddressForm when it is invalid and projectForm is valid', () => {
      createComponent();
      component.isProjectAddressVisible = true;
      component.civicAddressComponent = { civicAddressForm: { valid: false } as FormGroup } as CivicAddressComponent;

      component.onUpdateEvent();

      expect(component.selectedTab).toEqual(1);
      expect(component.showSpinner).toEqual(false);
    });

    it('should change tab to projectForm when it is invalid and civicAddressForm is valid', () => {
      projectForm = { valid: false } as FormGroup;
      createComponent();
      component.isProjectAddressVisible = true;
      component.civicAddressComponent = { civicAddressForm: { valid: true } as FormGroup } as CivicAddressComponent;

      component.onUpdateEvent();

      expect(component.selectedTab).toEqual(0);
      expect(component.showSpinner).toEqual(false);
    });

    it('should set showSpinner to false when projectForm is invalid', () => {
      projectForm = { invalid: true } as FormGroup;
      createComponent();
      component.isProjectAddressVisible = false;

      component.onUpdateEvent();

      expect(component.showSpinner).toEqual(false);
    });

    it('should combine the project form data with the trimble connect license id and and then call createProject. isNewProject=true', () => {
      const projectsFacadeSpy = jest.spyOn(projectsFacade, 'createProject');
      const mockProject = {
        id: 'id',
        name: 'new project',
        description: 'test description',
        endDate: '12/02/2021',
        startDate: '1/02/2021',
        licenseId: 'LIC_123456',
        currentUserRole: '',
      };
      const mockUsersToAdd = [{ email: 'test@com', role: ProjectUserRole.USER }];

      projectForm = {
        invalid: false,
        reset() {},
      } as FormGroup;

      createComponent();
      component.isNewProject = true;
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;
      component.civicAddressComponent = {
        civicAddressForm: {
          valid: true,
          value: {
            address1: '',
            address2: '',
            city: '',
            country: '',
            stateProvince: '',
            postalCode: '',
          },
        },
      } as CivicAddressComponent;

      const getProjectSpy = jest.spyOn(manageProjectService, 'getProjectFromForm').mockReturnValue(mockProject);
      const addUserSpy = jest.spyOn(component, 'getUsersToAdd').mockReturnValue(mockUsersToAdd);
      jest.spyOn(component, 'closePopUp').mockReturnValue(undefined);
      projectsFacade.connectLicenseId$ = of('LIC_123456');
      fixture.detectChanges();

      component.onCreateEvent();

      expect(getProjectSpy).toHaveBeenCalled();
      expect(addUserSpy).toHaveBeenCalledWith(true);
      expect(projectsFacadeSpy).toHaveBeenCalledWith({
        project: mockProject,
        usersToAdd: mockUsersToAdd,
      });
    });

    it('should get the data from the project form then call editProject. isNewProject=false', () => {
      const projectsFacadeSpy = jest.spyOn(projectsFacade, 'editProject');
      const mockProject = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        licenseId: null,
      };
      const mockUsersToAdd = [{ email: 'test@com', role: ProjectUserRole.USER }];
      const mockUsersToRemove = [{ email: 'test2@com', role: ProjectUserRole.USER }];
      projectForm = {
        invalid: false,
        reset() {},
      } as FormGroup;
      createComponent();
      component.isNewProject = false;
      component.selectedProject = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: 'TEST_ADMIN',
      } as ProjectModel;

      const manageProjectService = TestBed.inject(ManageProjectService);
      const getProjectSpy = jest.spyOn(manageProjectService, 'getProjectFromForm').mockReturnValue(mockProject);
      const addUserSpy = jest.spyOn(component, 'getUsersToAdd').mockReturnValue(mockUsersToAdd);
      const removeUserSpy = jest.spyOn(component, 'getUsersToRemove').mockReturnValue(mockUsersToRemove);
      jest.spyOn(component, 'closePopUp').mockReturnValue(undefined);

      const expectedSaveConfig: SaveProjectConfig = {
        project: mockProject,
        usersToAdd: mockUsersToAdd,
        usersToRemove: mockUsersToRemove,
        currentUserRole: 'TEST_ADMIN',
      };

      component.onUpdateEvent();

      expect(getProjectSpy).toHaveBeenCalled();
      expect(addUserSpy).toHaveBeenCalledWith(false);
      expect(removeUserSpy).toHaveBeenCalled();
      expect(projectsFacadeSpy).toHaveBeenCalledWith(expectedSaveConfig);
    });

    it('should get the data from the project form then call editProject. isNewProject=false&licenseId="mockId', () => {
      const projectsFacadeSpy = jest.spyOn(projectsFacade, 'editProject');
      const mockProject = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        licenseId: 'mockId',
      };
      const mockUsersToAdd = [{ email: 'test@com', role: ProjectUserRole.USER }];
      const mockUsersToRemove = [{ email: 'test2@com', role: ProjectUserRole.USER }];
      projectForm = {
        invalid: false,
        reset() {},
      } as FormGroup;
      createComponent();
      component.isNewProject = false;
      component.selectedProject = {
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: 'TEST_ADMIN',
      } as ProjectModel;

      const manageProjectService = TestBed.inject(ManageProjectService);
      const getProjectSpy = jest.spyOn(manageProjectService, 'getProjectFromForm').mockReturnValue(mockProject);
      const addUserSpy = jest.spyOn(component, 'getUsersToAdd').mockReturnValue(mockUsersToAdd);
      const removeUserSpy = jest.spyOn(component, 'getUsersToRemove').mockReturnValue(mockUsersToRemove);
      jest.spyOn(component, 'closePopUp').mockReturnValue(undefined);

      const expectedSaveConfig: SaveProjectConfig = {
        project: mockProject,
        usersToAdd: mockUsersToAdd,
        usersToRemove: mockUsersToRemove,
        currentUserRole: 'TEST_ADMIN',
      };

      component.onUpdateEvent();

      expect(getProjectSpy).toHaveBeenCalled();
      expect(addUserSpy).toHaveBeenCalledWith(false);
      expect(removeUserSpy).toHaveBeenCalled();
      expect(projectsFacadeSpy).toHaveBeenCalledWith(expectedSaveConfig);
    });

    describe('handle submit result: project status success or error', () => {
      it('should hide spinner, close popup and set form submitted to true if project status is edit project success', () => {
        jest.spyOn(manageProjectService, 'getProjectFromForm');
        projectForm = {
          invalid: false,
          reset() {},
          value: { projectUsers: {} },
        } as FormGroup;
        createComponent();
        jest.spyOn(component, 'getUsersToAdd');
        jest.spyOn(component, 'getUsersToRemove');
        const closeSpy = jest.spyOn(component, 'closePopUp');
        component.isNewProject = false;

        projectsFacade.projectStatus$ = of(ProjectStatus.EditProjectSuccess);
        fixture.detectChanges();

        component.isFormSubmitted = true;
        component.showSpinner = true;
        component.selectedProject = { currentUserRole: 'test' } as ProjectModel;

        component.onUpdateEvent();

        expect(component.showSpinner).toEqual(false);
        expect(component.isFormSubmitted).toEqual(false);
        expect(closeSpy).toHaveBeenCalled();
      });

      it('should hide spinner, close popup and emit the created project id and set form submitted to true if project status is create project success', () => {
        jest.spyOn(manageProjectService, 'getProjectFromForm');
        projectForm = {
          invalid: false,
          reset() {},
          value: { projectUsers: {} },
        } as FormGroup;
        projectsFacade.selectedProjectId$ = of('selected-project-id');
        createComponent();
        jest.spyOn(component, 'getUsersToAdd');
        jest.spyOn(component, 'getUsersToRemove');
        const closeSpy = jest.spyOn(component, 'closePopUp');
        component.isNewProject = false;

        projectsFacade.projectStatus$ = of(ProjectStatus.CreateProjectSuccess);
        fixture.detectChanges();

        component.isFormSubmitted = true;
        component.showSpinner = true;
        component.selectedProject = { currentUserRole: 'test' } as ProjectModel;

        component.onUpdateEvent();

        expect(component.showSpinner).toEqual(false);
        expect(component.isFormSubmitted).toEqual(false);
        expect(closeSpy).toHaveBeenCalledWith({ createdProjectId: 'selected-project-id' });
      });

      [ProjectStatus.CreateProjectFailed, ProjectStatus.EditProjectFailed].forEach((projStatus) => {
        it(`should hide spinner but leave popup open and form status unsubmitted if project status is ${ProjectStatus[projStatus]}`, () => {
          jest.spyOn(manageProjectService, 'getProjectFromForm');
          projectForm = {
            invalid: false,
            reset() {},
            value: { projectUsers: {} },
          } as FormGroup;
          createComponent();
          jest.spyOn(component, 'getUsersToAdd');
          jest.spyOn(component, 'getUsersToRemove');
          const closeSpy = jest.spyOn(component, 'closePopUp');
          component.isNewProject = false;

          projectsFacade.projectStatus$ = of(projStatus);
          fixture.detectChanges();

          component.isFormSubmitted = true;
          component.showSpinner = true;
          component.selectedProject = { currentUserRole: 'test' } as ProjectModel;

          component.onUpdateEvent();

          expect(component.showSpinner).toEqual(false);
          expect(component.isFormSubmitted).toEqual(true);
          expect(closeSpy).not.toHaveBeenCalled();
        });
      });

      it(`should NOT hide spinner or close popup or set form submitted value if project status is not a sucess or failed status`, () => {
        jest.spyOn(manageProjectService, 'getProjectFromForm');
        projectForm = {
          invalid: false,
          reset() {},
          value: { projectUsers: {} },
        } as FormGroup;
        createComponent();
        jest.spyOn(component, 'getUsersToAdd');
        jest.spyOn(component, 'getUsersToRemove');
        const closeSpy = jest.spyOn(component, 'closePopUp');
        component.isNewProject = false;

        projectsFacade.projectStatus$ = of(null);
        fixture.detectChanges();

        component.isFormSubmitted = true;
        component.showSpinner = true;
        component.selectedProject = { currentUserRole: 'test' } as ProjectModel;

        component.onUpdateEvent();

        expect(component.showSpinner).toEqual(true);
        expect(component.isFormSubmitted).toEqual(true);
        expect(closeSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('onCreateEvent()', () => {
    it('should be called when create button is clicked', () => {
      createComponent(() => {
        component.ngOnChanges({ isPopUpVisible: { currentValue: false } as SimpleChange });
      });
      const submitSpy = jest.spyOn(component, 'onCreateEvent');
      component.projectForm.setErrors({ whitespace: true });
      component.isPopUpVisible = component.isNewProject = true;
      fixture.detectChanges();

      const debugElement = fixture.debugElement.query(By.css('#btnCreateProject'));
      debugElement.nativeElement.click(new Event('click'));

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should be called on enter key', () => {
      createComponent(() => {
        component.ngOnChanges({ isPopUpVisible: { currentValue: false } as SimpleChange });
        jest.spyOn(component, 'onCreateEvent');
        component.onShowing();
        component.isPopUpVisible = component.isNewProject = true;
      });

      const debugForm = fixture.debugElement.query(By.css('#projectForm'));
      const nativeForm = debugForm.nativeElement;
      const enterKeySubmit = new KeyboardEvent('submit', { key: 'Enter', code: '13' });
      nativeForm.dispatchEvent(enterKeySubmit);

      expect(component.onCreateEvent).toHaveBeenCalled();
    });

    describe('without address', () => {
      it('should set form submitted status to true if the form is invalid', () => {
        projectForm = { invalid: true } as FormGroup;
        createComponent();
        component.isFormSubmitted = false;
        jest.spyOn(component, 'closePopUp');

        component.onCreateEvent();
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;

        expect(component.isFormSubmitted).toEqual(true);
      });

      it('should emit close event with selected project id when project was created with success', () => {
        projectForm = { invalid: false, value: {} } as FormGroup;
        projectsFacade.projectStatus$ = of(ProjectStatus.CreateProjectSuccess);
        projectsFacade.selectedProjectId$ = of('selected-project-id');
        createComponent();
        jest.spyOn(component, 'closePopUp').mockImplementation(() => {});

        component.onCreateEvent();

        expect(component.isFormSubmitted).toEqual(false);
        expect(component.showSpinner).toEqual(false);
        expect(component.closePopUp).toHaveBeenCalledWith({ createdProjectId: 'selected-project-id' });
      });

      it('should not update project and address when createAddress operation failed', () => {
        const projectsFacadeSpy = jest.spyOn(projectsFacade, 'createAddress');
        projectForm = { valid: true } as FormGroup;
        createComponent();
        component.isProjectAddressVisible = true;
        component.addressUuid = undefined;

        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;
        const closePopupSpy = jest.spyOn(component, 'closePopUp').mockImplementation(() => {});

        const expected = {
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest;

        const isCreatedAddressFailure = new Subject<any>();

        projectsFacade.isCreatedAddressFailure$ = isCreatedAddressFailure.asObservable();
        jest.spyOn(projectsFacade.isCreatedAddressFailure$, 'pipe').mockReturnValue(of({ errorMessage: 'error' }));

        isCreatedAddressFailure.next(true);

        component.onUpdateEvent();

        expect(projectsFacadeSpy).toHaveBeenCalledWith(expected);
        expect(component.showSpinner).toEqual(false);
        expect(closePopupSpy).toHaveBeenCalled();
      });
    });

    describe('with address', () => {
      it('should not change tab to civicAddressForm when it is invalid and projectForm is valid', () => {
        createComponent();
        component.isProjectAddressVisible = true;
        component.civicAddressComponent = { civicAddressForm: { valid: false } } as CivicAddressComponent;
        component.isAddressFormRequired = true;

        component.onCreateEvent();

        expect(component.selectedTab).toEqual(undefined);
        expect(component.showSpinner).toEqual(true);
      });

      it('should change tab to projectForm when it is invalid and civicAddressForm is valid', () => {
        projectForm = { valid: false } as FormGroup;
        createComponent();
        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = { civicAddressForm: { valid: true } } as CivicAddressComponent;

        component.onCreateEvent();

        expect(component.selectedTab).toEqual(0);
        expect(component.showSpinner).toEqual(false);
      });

      it('should create project and address when isProjectAddressVisible is true and forms are valid', () => {
        const projectsFacadeSpy = jest.spyOn(projectsFacade, 'createAddress');
        projectForm = {
          valid: true,
          value: { projectUsers: ['test@email.com'] },
        } as FormGroup;
        createComponent();
        component.addressUuid = 'address-id';
        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;
        projectsFacade.isCreatedAddressSuccess$ = of({ addressId: 'address-id' } as {
          addressId: string;
        } & Action<'[Projects] Create Address Success'>);
        fixture.detectChanges();

        component.onCreateEvent();

        expect(component.addressUuid).toEqual('address-id');
        expect(projectsFacadeSpy).toHaveBeenCalledWith({
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest);
      });

      it('should update address when create project success', () => {
        const projectsFacadeSpy = jest.spyOn(projectsFacade, 'updateAddress');
        let isCreateProjectSuccess: Subject<any>;
        projectForm = { valid: true, value: { name: 'Project name' } } as FormGroup;
        createComponent();

        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;

        const expectedAddress = {
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest;

        isCreateProjectSuccess = new Subject();

        projectsFacade.isCreateProjectSuccess$ = isCreateProjectSuccess.asObservable();
        jest.spyOn(projectsFacade.isCreateProjectSuccess$, 'pipe').mockReturnValue(of({ payload: { id: '123456' } }));

        isCreateProjectSuccess.next(true);

        fixture.detectChanges();

        component.onCreateEvent();

        expect(projectsFacadeSpy).toHaveBeenCalledWith(undefined, expectedAddress, '123456');
      });

      it('should not update address when create project failed', () => {
        projectForm = { valid: true } as FormGroup;
        createComponent();

        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;

        const expected = {
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest;

        const isCreateProjectFailure = new Subject<any>();

        projectsFacade.isCreateProjectFailure$ = isCreateProjectFailure.asObservable();
        jest.spyOn(projectsFacade.isCreateProjectFailure$, 'pipe').mockReturnValue(of({ errorMessage: 'error' }));
        const closePopupSpy = jest.spyOn(component, 'closePopUp').mockImplementation(() => {});

        isCreateProjectFailure.next(true);

        component.onCreateEvent();

        expect(component.showSpinner).toEqual(false);
        expect(closePopupSpy).toHaveBeenCalled();
      });

      it('should not create project and address when createAddress operation failed', () => {
        const projectsFacadeSpy = jest.spyOn(projectsFacade, 'createAddress');
        projectForm = { valid: true } as FormGroup;
        createComponent();
        component.addressUuid = 'address-id';
        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;

        const expected = {
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest;

        const isCreatedAddressFailure = new Subject<any>();

        projectsFacade.isCreatedAddressFailure$ = isCreatedAddressFailure.asObservable();
        jest.spyOn(projectsFacade.isCreatedAddressFailure$, 'pipe').mockReturnValue(of({ errorMessage: 'error' }));

        isCreatedAddressFailure.next(true);

        component.onCreateEvent();

        expect(component.addressUuid).toEqual('address-id');
        expect(projectsFacadeSpy).toHaveBeenCalledWith(expected);
      });

      it('should create an address when the projects does not have one', () => {
        const projectsFacadeSpy = jest.spyOn(projectsFacade, 'createAddress');
        let isCreatedAddressSuccess: Subject<any>;

        projectForm = { valid: true, value: { projectUsers: ['test@email.com'] } } as FormGroup;
        createComponent();
        component.addressUuid = undefined;
        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;

        const expected = {
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest;

        isCreatedAddressSuccess = new Subject();

        projectsFacade.isCreatedAddressSuccess$ = isCreatedAddressSuccess.asObservable();
        jest.spyOn(projectsFacade.isCreatedAddressSuccess$, 'pipe').mockReturnValue(of({ addressId: 'address-uuid' }));

        isCreatedAddressSuccess.next(true);
        fixture.detectChanges();

        component.onUpdateEvent();

        expect(component.addressUuid).toEqual('address-uuid');
        expect(projectsFacadeSpy).toHaveBeenCalledWith(expected);
      });

      it('should not create an address when the createAddress operation failed', () => {
        const projectsFacadeSpy = jest.spyOn(projectsFacade, 'createAddress');
        let isCreatedAddressFailure: Subject<any>;

        projectForm = { valid: true } as FormGroup;
        createComponent();
        component.addressUuid = undefined;
        component.isProjectAddressVisible = true;
        component.isAddressFormRequired = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'stateProvince',
              postalCode: 'postalCode',
            },
          },
        } as CivicAddressComponent;

        const expected = {
          address1: 'address1',
          address2: 'address2',
          city: 'city',
          country: 'country',
          stateProvince: 'stateProvince',
          postalCode: 'postalCode',
        } as AddressRequest;

        isCreatedAddressFailure = new Subject();

        projectsFacade.isCreatedAddressFailure$ = isCreatedAddressFailure.asObservable();
        jest.spyOn(projectsFacade.isCreatedAddressFailure$, 'pipe').mockReturnValue(of({ errorMessage: 'error' }));
        const closePopUpSpy = jest.spyOn(component, 'closePopUp');

        isCreatedAddressFailure.next(true);

        component.onUpdateEvent();

        expect(component.addressUuid).toEqual(undefined);
        expect(projectsFacadeSpy).toHaveBeenCalledWith(expected);
        expect(closePopUpSpy).toHaveBeenCalled();
      });
    });
  });

  describe('onAddressChange', () => {
    it('should set isAddressFormRequired to true, if any address field was changed', () => {
      createComponent();
      const changedAddress = {
        updatedCivicAddress: {
          country: '',
          address1: 'test',
          address2: '',
          city: '',
          stateProvince: null,
          postalCode: '',
        },
      };

      component.onAddressChange(changedAddress);
      expect(component.isAddressFormRequired).toBeTruthy();
    });
  });

  describe('onTabChange()', () => {
    it('should change tab', () => {
      createComponent(() => {
        component.ngOnChanges({ isPopUpVisible: { currentValue: false } as SimpleChange });
      });

      component.onShowing();
      component.onTabChange({ detail: 'projectAddressTab' });

      expect(component.tabs[1].active).toEqual(true);
    });
  });

  describe('getAddressFromForm()', () => {
    it('should get address from form when form values present', () => {
      createComponent();
      component.isProjectAddressVisible = true;
      component.civicAddressComponent = {
        civicAddressForm: {
          valid: true,
          value: {
            address1: 'address1',
            address2: 'address2',
            city: 'city',
            country: 'country',
            stateProvince: 'state',
            postalCode: 'postalCode',
          },
        },
      } as CivicAddressComponent;

      const civicAddressFormValue = component['getAddressFromForm'](component.civicAddressComponent.civicAddressForm);

      expect(civicAddressFormValue.address1).toEqual('address1');
      expect(civicAddressFormValue.address2).toEqual('address2');
      expect(civicAddressFormValue.city).toEqual('city');
      expect(civicAddressFormValue.stateProvince).toEqual('state');
      expect(civicAddressFormValue.country).toEqual('country');
      expect(civicAddressFormValue.postalCode).toEqual('postalCode');
    });

    [null, undefined].forEach((value) => {
      it('should get empty string from address form when form values are null or undefined', () => {
        createComponent();
        component.isProjectAddressVisible = true;
        component.civicAddressComponent = {
          civicAddressForm: {
            valid: true,
            value: {
              address1: value,
              address2: value,
              city: value,
              country: value,
              stateProvince: value,
              postalCode: value,
            },
          },
        } as CivicAddressComponent;

        const civicAddressFormValue = component['getAddressFromForm'](component.civicAddressComponent.civicAddressForm);

        expect(civicAddressFormValue.address1).toEqual('');
        expect(civicAddressFormValue.address2).toEqual('');
        expect(civicAddressFormValue.city).toEqual('');
        expect(civicAddressFormValue.stateProvince).toEqual('');
        expect(civicAddressFormValue.country).toEqual('');
        expect(civicAddressFormValue.postalCode).toEqual('');
      });
    });
  });

  describe('closePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      createComponent();
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;
      component.selectedProjectUsers = [
        { company: { id: 'a' } as UserDetailsResponse },
        { company: { id: 'b' } as UserDetailsResponse },
      ] as UserDetailsResponse[];

      jest.spyOn(component.emailInput, 'reset');
      jest.spyOn(component.close, 'emit');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalledWith({});
      expect(component.projectForm.reset).toHaveBeenCalled();
      expect(component.emailInput.reset).toHaveBeenCalled();
      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should emit with the arguments when arguments are passed', () => {
      createComponent();
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;
      component.selectedProjectUsers = [
        { company: { id: 'a' } as UserDetailsResponse },
        { company: { id: 'b' } as UserDetailsResponse },
      ] as UserDetailsResponse[];
      const args = { createdProjectId: 'created-project-id' };

      jest.spyOn(component.emailInput, 'reset');
      jest.spyOn(component.close, 'emit');

      component.closePopUp(args);

      expect(component.close.emit).toHaveBeenCalledWith(args);
      expect(component.projectForm.reset).toHaveBeenCalled();
      expect(component.emailInput.reset).toHaveBeenCalled();
      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('emitPreviousPopupVisibility() should emit showPreviousPopup', () => {
      createComponent();

      jest.spyOn(component.showPreviousPopup, 'emit');

      component.emitPreviousPopupVisibility();

      expect(component.showPreviousPopup.emit).toHaveBeenCalled();
    });

    it('should be called when the popup is hidden', () => {
      createComponent();
      component.emailInput = {
        reset() {},
      } as EmailInputComponent;
      component.projectNameInput = {
        nativeElement: {
          focus() {},
        },
      };
      component.selectedProjectUsers = [
        { company: { id: 'a' } as UserDetailsResponse },
        { company: { id: 'b' } as UserDetailsResponse },
      ] as UserDetailsResponse[];

      jest.spyOn(component.emailInput, 'reset');
      jest.spyOn(component.close, 'emit');
      jest.spyOn(component, 'closePopUp');
      jest.spyOn(component, 'onShown');
      jest.spyOn(component.projectNameInput.nativeElement, 'focus');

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

  describe('getUsersForView()', () => {
    it('should return an empty array if users list is empty', () => {
      createComponent();
      const users = component.getUsersForView([]);
      expect(users).toEqual([]);
    });

    it('should generate a list of emails using the provided project users, excluding the current user and deleted users', () => {
      createComponent();
      component.currentUserId = 'abc42';
      const mockUsers = [
        { email: 'wallE@aol.com', tiduuid: 'abc42', status: 'ACTIVE' } as UserDetailsResponse,
        { email: 'hal9000@aol.com', tiduuid: 'asdf1', status: 'REMOVED' } as UserDetailsResponse,
        { email: 'bender@aol.com', tiduuid: 'asdf2', status: 'ACTIVE' } as UserDetailsResponse,
        { email: 'r2d2@aol.com', tiduuid: 'asdf3', status: 'ACTIVE' } as UserDetailsResponse,
      ] as UserDetailsResponse[];
      const users = component.getUsersForView(mockUsers);

      expect(users.length).toEqual(2);
      expect(users.includes('r2d2@aol.com')).toBeTruthy();
      expect(users.includes('bender@aol.com')).toBeTruthy();
    });
  });

  describe('getUsersToAdd()', () => {
    [undefined, { emails: undefined }, { emails: [] }].forEach((formUsersValue) => {
      it(`should return an empty array if form user list is '${formUsersValue}'`, () => {
        createComponent();
        component.projectForm.value.projectUsers = formUsersValue;

        const result = component.getUsersToAdd(true);

        expect(result).toEqual([]);
      });
    });

    it('should return all users added in the form when creating a new project', () => {
      createComponent();
      const mockFormData = {
        id: [],
        projectName: [''],
        projectDescription: [],
        startDate: [],
        endDate: [],
        projectUsers: { emails: ['number5@aol.com', 'sonny@aol.com'] },
      };
      component.projectForm.setValue(mockFormData);

      const expected = [
        { email: 'number5@aol.com', role: 'USER' },
        { email: 'sonny@aol.com', role: 'USER' },
      ];

      const result = component.getUsersToAdd(true);

      expect(result).toEqual(expected);
    });

    it('should return the newly added users, and the re-added users, when editing a new project', () => {
      createComponent();
      const mockSelectedProjectUsers = [
        { email: 'wallE@aol.com', tiduuid: 'abc42', status: 'ACTIVE' } as UserDetailsResponse,
        { email: 'hal9000@aol.com', tiduuid: 'asdf1', status: 'ACTIVE' } as UserDetailsResponse,
        { email: 'bender@aol.com', tiduuid: 'asdf2', status: 'PENDING' } as UserDetailsResponse,
        { email: 'r2d2@aol.com', tiduuid: 'asdf3', status: 'ACTIVE' } as UserDetailsResponse,
        { email: 'number5@aol.com', tiduuid: 'asdf4', status: 'ACTIVE' } as UserDetailsResponse,
        { email: 'GurenLagann@aol.com', tiduuid: 'asdf5', status: 'REMOVED' } as UserDetailsResponse,
      ] as UserDetailsResponse[];
      component.selectedProjectUsers = mockSelectedProjectUsers;

      const mockFormData = {
        id: [],
        projectName: [''],
        projectDescription: [],
        startDate: [],
        endDate: [],
        projectUsers: { emails: ['sonny@aol.com', 'gurenlagann@aol.com'] },
      };
      component.projectForm.setValue(mockFormData);

      const expected = [
        { email: 'sonny@aol.com', role: 'USER' }, // new
        { email: 'gurenlagann@aol.com', role: 'USER' }, // re-added
      ];

      const result = component.getUsersToAdd(false);

      expect(result).toEqual(expected);
    });
  });

  describe('getUsersToRemove()', () => {
    [undefined, { emails: undefined }, { emails: [] }].forEach((formUsersValue) => {
      it(`should return an empty array if form user list is '${formUsersValue}'`, () => {
        createComponent();
        component.projectForm.value.projectUsers = formUsersValue;

        const result = component.getUsersToRemove();

        expect(result).toEqual([]);
      });
    });

    it('should return users that were removed during form edit, excluding the current user and previously removed users', () => {
      createComponent();
      const mockSelectedProjectUsers = [
        { email: 'wallE@aol.com', tiduuid: 'abc42', id: 'abc420', status: 'ACTIVE' } as UserDetailsResponse, // current user, should not attempt removal
        { email: 'hal9000@aol.com', tiduuid: 'asdf1', id: 'asdf10', status: 'ACTIVE' } as UserDetailsResponse, // should remain
        { email: 'bender@aol.com', tiduuid: 'asdf2', id: 'asdf20', status: 'PENDING' } as UserDetailsResponse, // should remain
        { email: 'r2d2@aol.com', tiduuid: 'asdf3', id: 'asdf30', status: 'ACTIVE' } as UserDetailsResponse, // should be removed
        { email: 'number5@aol.com', tiduuid: 'asdf4', id: 'asdf40', status: 'REMOVED' } as UserDetailsResponse, // already removed, should not attempt removal
        { email: 'GurenLagann@aol.com', tiduuid: 'asdf5', id: 'asdf50', status: 'ACTIVE' } as UserDetailsResponse, // should be removed
      ] as UserDetailsResponse[];
      component.selectedProjectUsers = mockSelectedProjectUsers;

      const mockFormData = {
        id: [],
        projectName: [''],
        projectDescription: [],
        startDate: [],
        endDate: [],
        projectUsers: { emails: ['hal9000@aol.com', 'bender@aol.com'] },
      };
      component.projectForm.setValue(mockFormData);
      component.currentUserId = 'abc42';

      const expected = [
        { id: 'asdf30', email: 'r2d2@aol.com' },
        { id: 'asdf50', email: 'GurenLagann@aol.com' },
      ];

      const result = component.getUsersToRemove();

      expect(result).toEqual(expected);
    });
  });

  describe('isAddressTabActive()', () => {
    [true, false].forEach((value) => {
      it(`should return ${value} when address tab is active`, () => {
        createComponent();

        component.tabs = [
          {
            id: 'projectTab',
            active: !value,
          },
          {
            id: 'projectAddressTab',
            active: value,
          },
        ];

        let result = component.isAddressTabActive();

        expect(result).toEqual(value);
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      createComponent();
      const subSpy = jest.spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(subSpy).toHaveBeenCalled();
    });
  });
});
