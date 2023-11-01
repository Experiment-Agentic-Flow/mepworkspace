import { getDebugNode } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { EmailInputComponent } from '@hcworkspace/shared/legacy/ui';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { AddressRequest, AddressResponse, ProjectModel, ProjectStatus, SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { ManageProjectService } from '../../services/manage-project.service';
import { ManageProjectComponent } from './manage-project.component';
import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
import { CivicAddressComponent } from '@hcworkspace/shared/user-interface/mep-civic-address';

describe('ManageProjectComponent', () => {
  let component: ManageProjectComponent;
  let fixture: ComponentFixture<ManageProjectComponent>;

  const formBuilder: FormBuilder = new FormBuilder();
  beforeEach(async () => {
    const projectsFacadeStub = <any>{
      address$: EMPTY,
      connectLicenseId$: of('LIC_123456'),
      projectStatus$: of(),
      selectedProjectUsers$: of([]),
      selectedProject$: of(<any>{ id: 'test' }),
      isCreatedAddressSuccess$: EMPTY,
      isCreatedAddressFailure$: EMPTY,
      createProject() {},
      createAddress() {},
      editProject() {},
      updateAddress() {},
      loadUsersForProject() {},
    };

    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule, MockModule(MatTabsModule),],
      declarations: [ManageProjectComponent, MockDirective(SpinnerDirective), MockComponent(EmailInputComponent), MockComponent(CivicAddressComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: FormBuilder, useFactory: () => formBuilder },
        {
          provide: ManageProjectService,
          useFactory: () =>
            MockService(ManageProjectService, {
              createProjectForm() {
                return new FormBuilder().group({
                  id: [],
                  projectName: [],
                  projectDescription: [],
                  startDate: [],
                  endDate: [],
                  projectUsers: [],
                });
              },
              getProjectFromForm() {
                return <any>{};
              },
              patchFormValue() {},
            }),
        },
        {
          provide: StateService,
          useFactory: () =>
            MockService(StateService, {
              userId$: of('userId'),
              isProjectAddressVisible$: EMPTY
            }),
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageProjectComponent);
    component = fixture.componentInstance;
    component.projectForm = <any>{ reset() {} };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should create the project form', () => {
      const manageProjectService = TestBed.inject(ManageProjectService);
      const createProjectFormSpy = spyOn(manageProjectService, 'createProjectForm');

      const fixture = TestBed.createComponent(ManageProjectComponent);
      fixture.detectChanges();

      expect(createProjectFormSpy).toHaveBeenCalled();
    });

    it('should set the selected project', () => {
      const project = <any>{
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: 'TEST_ADMIN',
      };

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of(project);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      component.isNewProject = true;
      fixture.detectChanges();

      expect(component.selectedProject).toEqual(project);
    });

    [true, false].forEach((value) => {
    it('should set the isProjectAddressVisible from state', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isProjectAddressVisible$ = of(value);

        const fixture = TestBed.createComponent(ManageProjectComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isProjectAddressVisible).toEqual(value);
      });
    })

    it('should set the selected project and set edit values if it is not a new project', () => {
      const project = <any>{
        id: 'testId',
        name: 'testName',
        description: 'testDescription',
        startDate: 'testStartDate',
        endDate: 'testEndDate',
        currentUserRole: 'TEST_ADMIN',
      };

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of(project);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      component.isNewProject = false;
      const setEditValuesSpy = spyOn(component, 'setEditValues');
      fixture.detectChanges();

      expect(component.selectedProject).toEqual(project);
      expect(setEditValuesSpy).toHaveBeenCalled();
    });

    it('should set the selected project users but not update the form is it is a new project', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectUsers$ = of([{ company: { id: 'test' } }]);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      component.isNewProject = true;
      const setEditValuesSpy = spyOn(component, 'setEditValues');
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([{ company: { id: 'test' } }]);
      expect(setEditValuesSpy).not.toHaveBeenCalled();
    });

    it('should set the selected project users and update the form if it is not a new project', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectUsers$ = of([{ company: { id: 'test' } }]);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      component.isNewProject = false;
      const setEditValuesSpy = spyOn(component, 'setEditValues');
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([{ company: { id: 'test' } }]);
      expect(setEditValuesSpy).toHaveBeenCalled();
    });

    it('should set the selected project users to an empty array when users are undefined in state', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectUsers$ = of(undefined);

      const fixture = TestBed.createComponent(ManageProjectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should set current user id from state', () => {
      const stateService = TestBed.inject(StateService);
      stateService.userId$ = of('userId');

      fixture.detectChanges();

      expect(component.currentUserId).toEqual('userId');
    });
  });

  describe('onShown()', () => {
    it('should (re)set project form submitted status to false', () => {
      component.projectNameInput = { nativeElement: { focus() {} } };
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
      component.selectedProject = <any>{ id: 'test' };
      const editSpy = spyOn(component, 'setEditValues');
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const loadSpy = spyOn(projectsFacadeStub, 'loadUsersForProject');

      component.onShowing();
      fixture.detectChanges();

      expect(editSpy).toHaveBeenCalled();
      expect(loadSpy).toHaveBeenCalledWith('test');
    });

    it('should not load user data or set edit values if isNewProject is true', () => {
      component.isNewProject = true;
      component.emailInput = <any>{ reset() {} };
      const editSpy = spyOn(component, 'setEditValues');
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const loadSpy = spyOn(projectsFacadeStub, 'loadUsersForProject');

      component.onShowing();
      fixture.detectChanges();

      expect(editSpy).not.toHaveBeenCalled();
      expect(loadSpy).not.toHaveBeenCalled();
    });

    it('should call clearForm if isNewProject is true', () => {
      component.isNewProject = true;
      const clearSpy = spyOn(component, 'clearForm');

      component.onShowing();
      fixture.detectChanges();

      expect(clearSpy).toHaveBeenCalled();
    });

    it('should load the address infromation when the isProjectAddressVisible flag is true', () => {
      const address = {
        address: 'address',
        addressLine2: 'address2',
        city: 'city',
        country: 'country'
      } as AddressResponse;
      component.isNewProject = false;
      component.isProjectAddressVisible = true;
      component.selectedProject = <any>{ id: 'test' };

      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const loadSpy = spyOn(projectsFacadeStub, 'loadUsersForProject');
      projectsFacadeStub.address$ = of(address);

      component.onShowing();
      fixture.detectChanges();

      expect(loadSpy).toHaveBeenCalledWith('test');
    });
  });

  describe('clearForm', () => {
    it('should reset projectForm', () => {
      component.projectForm = <any>{ reset() {} };
      component.emailInput = <any>{ reset() {} };
      const resetSpy = spyOn(component.projectForm, 'reset');

      component.clearForm();
      fixture.detectChanges();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should reset addressForm and tabIndex', () => {
      component.isProjectAddressVisible = true;

      component.projectForm = <any>{ reset() {} };
      component.civicAddressComponent = { civicAddressForm: <any> { reset() {} } } as any;
      component.emailInput = <any>{ reset() {} };
      const resetSpy = spyOn(component.projectForm, 'reset');

      component.clearForm();
      fixture.detectChanges();

      expect(resetSpy).toHaveBeenCalled();
      expect(component.selectedTab).toEqual(0);
    });

    it('should reset emailInput', () => {
      component.projectForm = <any>{ reset() {} };
      component.emailInput = <any>{ reset() {} };
      const resetSpy = spyOn(component.emailInput, 'reset');

      component.clearForm();
      fixture.detectChanges();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should clear selectedProjectUsers', () => {
      component.projectForm = <any>{ reset() {} };
      component.emailInput = <any>{ reset() {} };
      component.selectedProjectUsers = ['a', 'b'] as any;

      component.clearForm();
      fixture.detectChanges();

      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should not throw an exception if clearForm is called and projectForm is not defined', () => {
      component.emailInput = <any>{ reset() {} };
      component.projectForm = undefined;
      component.selectedProjectUsers = ['a', 'b'] as any;

      let err;

      try {
        component.clearForm();
        fixture.detectChanges();
      } catch (e) {
        err = e;
      }

      expect(err).not.toBeDefined();
    });

    it('should not throw an exception if clearForm is called and emailInput is not defined', () => {
      component.projectForm = <any>{ reset() {} };
      component.emailInput = undefined;
      component.selectedProjectUsers = ['a', 'b'] as any;

      let err;

      try {
        component.clearForm();
        fixture.detectChanges();
      } catch (e) {
        err = e;
      }

      expect(err).not.toBeDefined();
    });
  });

  describe('setEditValues', () => {
    it('should get users for view and patch the form values', () => {
      const manageProjectService = TestBed.inject(ManageProjectService);
      const patchFormValueSpy = spyOn(manageProjectService, 'patchFormValue');

      const getUsersForViewSpy = spyOn(component, 'getUsersForView').and.returnValue(<any>[{}]);

      component.setEditValues();

      expect(patchFormValueSpy).toHaveBeenCalled();
      expect(getUsersForViewSpy).toHaveBeenCalled();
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
        component.isFormSubmitted = formSubmitted;
        component.projectForm = <any>{ get() {} };
        const mockControl = <any>{ invalid: invalid };
        const getSpy = spyOn(component.projectForm, 'get').and.returnValue(mockControl);

        const isInvalidProjectName = component.projectForm.get('projectName').invalid && component.isFormSubmitted;

        expect(isInvalidProjectName).toBe(expected);
        expect(getSpy).toHaveBeenCalledWith('projectName');
      });
    });
  });

  describe('onUpdateEvent', () => {
    it('should update the address with the information from addressForm', () => {
      component.addressUuid = 'address-id'
      component.isProjectAddressVisible = true;
      component.projectForm = <any>{ valid: true, value: { projectUsers: [ "test@email.com" ] } };
      component.civicAddressComponent = { civicAddressForm: <any> {
          valid: true,
          value: {
            address1: 'address1',
            address2: 'address2',
            city: 'city',
            country: 'country',
            stateProvince: 'state',
            postalCode: 'postalCode'
          }
        }
      } as any;

      const expected = {
        address: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        state: 'state',
        postalCode: 'postalCode'
      } as AddressRequest;

      const projectsFacade = TestBed.inject(ProjectsFacade);
      const updateAddressSpy = spyOn(projectsFacade, 'updateAddress');
      spyOn(projectsFacade, 'editProject');

      component.onUpdateEvent();

      expect(updateAddressSpy).toHaveBeenCalledWith('address-id', expected);
    });

    it('should change tab to civicAddressForm when it is invalid and projectForm is valid', () => {
      component.isProjectAddressVisible = true;
      component.projectForm = <any>{ valid: true };
      component.civicAddressComponent = { civicAddressForm: <any>{ valid: false } } as any;

      component.onUpdateEvent();

      expect(component.selectedTab).toEqual(1);
      expect(component.showSpinner).toEqual(false);
    });

    it('should change tab to projectForm when it is invalid and civicAddressForm is valid', () => {
      component.isProjectAddressVisible = true;
      component.projectForm = <any>{ valid: false };
      component.civicAddressComponent = { civicAddressForm: <any>{ valid: true } } as any;

      component.onUpdateEvent();

      expect(component.selectedTab).toEqual(0);
      expect(component.showSpinner).toEqual(false);
    });

    it('should set showSpinner to false when projectForm is invalid', () => {
      component.isProjectAddressVisible = false;
      component.projectForm = <any>{ invalid: true };

      component.onUpdateEvent();

      expect(component.showSpinner).toEqual(false);
    });
  });

  describe('onCreateEvent()', () => {
    it('should be called when create button is clicked', () => {
      const submitSpy = spyOn(component, 'onCreateEvent');
      component.projectForm.setErrors({ whitespace: true });
      component.isPopUpVisible = component.isNewProject = true;
      fixture.detectChanges();

      const debugElement = fixture.debugElement.query(By.css('#btnCreateProject'));
      debugElement.nativeElement.click(new Event('click'));

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should be called on enter key', () => {
      const manageProjectService = TestBed.inject(ManageProjectService);
      spyOn(manageProjectService, 'createProjectForm').and.callThrough();

      const submitSpy = spyOn(component, 'onCreateEvent');
      component.isPopUpVisible = component.isNewProject = true;
      fixture.detectChanges();

      const debugForm = fixture.debugElement.query(By.css('#projectForm'));
      const nativeForm = debugForm.nativeElement;
      const enterKeySubmit = new KeyboardEvent('submit', { key: 'Enter', code: '13' });
      nativeForm.dispatchEvent(enterKeySubmit);

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should set form submitted status to true if the form is invalid', () => {
      component.projectForm = <any>{ invalid: true };
      component.isFormSubmitted = false;
      spyOn(component, 'closePopUp');

      component.onCreateEvent();

      expect(component.isFormSubmitted).toEqual(true);
    });

    it('should change tab to civicAddressForm when it is invalid and projectForm is valid', () => {
      component.isProjectAddressVisible = true;
      component.projectForm = <any>{ valid: true };
      component.civicAddressComponent = { civicAddressForm: <any>{ valid: false } } as any;

      component.onCreateEvent();

      expect(component.selectedTab).toEqual(1);
      expect(component.showSpinner).toEqual(false);
    });

    it('should change tab to projectForm when it is invalid and civicAddressForm is valid', () => {
      component.isProjectAddressVisible = true;
      component.projectForm = <any>{ valid: false };
      component.civicAddressComponent = { civicAddressForm: <any>{ valid: true } } as any;

      component.onCreateEvent();

      expect(component.selectedTab).toEqual(0);
      expect(component.showSpinner).toEqual(false);
    });

    describe('isNewProject', () => {
      it('should combine the project form data with the trimble connect license id and and then call createProject. isNewProject=true', () => {
        const mockProject = {
          id: 'id',
          name: 'new project',
          description: 'test description',
          endDate: '12/02/2021',
          startDate: '1/02/2021',
          licenseId: 'LIC_123456',
          currentUserRole: '',
        };
        const mockUsersToAdd = <any>[{ email: 'test@com', role: 'USER' }];
        component.isNewProject = true;
        component.emailInput = <any>{ reset() {} };

        const manageProjectService = TestBed.inject(ManageProjectService);
        const getProjectSpy = spyOn(manageProjectService, 'getProjectFromForm').and.returnValue(mockProject);
        const addUserSpy = spyOn(component, 'getUsersToAdd').and.returnValue(mockUsersToAdd);
        spyOn(component, 'closePopUp').and.returnValue();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        const createProjectSpy = spyOn(projectsFacade, 'createProject');
        projectsFacade.connectLicenseId$ = of('LIC_123456');
        fixture.detectChanges();

        const expectedSaveConfig: SaveProjectConfig = {
          project: mockProject,
          usersToAdd: mockUsersToAdd,
        };

        component.projectForm = <any>{
          invalid: false,
          reset() {},
        };

        component.onCreateEvent();

        expect(getProjectSpy).toHaveBeenCalled();
        expect(addUserSpy).toHaveBeenCalledWith(true);
        expect(createProjectSpy).toHaveBeenCalledWith(expectedSaveConfig);
      });

      it('should create project and address when isProjectAddressVisible is true and forms are valid', () => {
        let isCreatedAddressSuccess: Subject<any>;

        component.addressUuid = 'address-id'
        component.isProjectAddressVisible = true;
        component.projectForm = <any>{ valid: true, value: { projectUsers: [ "test@email.com" ] } };
        component.civicAddressComponent = { civicAddressForm: <any> {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'state',
              postalCode: 'postalCode'
            }
          }
        } as any;

        const expected = {
          address: 'address1',
          addressLine2: 'address2',
          city: 'city',
          country: 'country',
          state: 'state',
          postalCode: 'postalCode'
        } as AddressRequest;

        isCreatedAddressSuccess = new Subject();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        const createAddressSpy = spyOn(projectsFacade, 'createAddress');
        spyOn(projectsFacade, 'createProject');
        projectsFacade.isCreatedAddressSuccess$ = isCreatedAddressSuccess.asObservable();
        spyOn(projectsFacade.isCreatedAddressSuccess$, 'pipe').and.returnValue(of({ uuid: 'address-uuid' }));

        isCreatedAddressSuccess.next(true);
        fixture.detectChanges();

        component.onCreateEvent();

        expect(component.addressUuid).toEqual('address-uuid');
        expect(createAddressSpy).toHaveBeenCalledWith(expected);
      });

      it('should not create project and address when createAddress operation failed', () => {
        let isCreatedAddressFailure: Subject<any>;

        component.addressUuid = 'address-id'
        component.isProjectAddressVisible = true;
        component.projectForm = <any>{ valid: true };
        component.civicAddressComponent = { civicAddressForm: <any> {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'state',
              postalCode: 'postalCode'
            }
          }
        } as any;

        const expected = {
          address: 'address1',
          addressLine2: 'address2',
          city: 'city',
          country: 'country',
          state: 'state',
          postalCode: 'postalCode'
        } as AddressRequest;

        isCreatedAddressFailure = new Subject();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.isCreatedAddressFailure$ = isCreatedAddressFailure.asObservable();

        const createAddressSpy = spyOn(projectsFacade, 'createAddress');
        spyOn(projectsFacade.isCreatedAddressFailure$, 'pipe').and.returnValue(of({ errorMessage: 'error' }));
        const closePopUpSpy = spyOn(component, 'closePopUp');

        isCreatedAddressFailure.next(true);

        component.onCreateEvent();

        expect(component.addressUuid).toEqual('address-id');
        expect(createAddressSpy).toHaveBeenCalledWith(expected);
        expect(closePopUpSpy).toHaveBeenCalled();
      });

      it('should create an address when the projects does not have one', () => {
        let isCreatedAddressSuccess: Subject<any>;

        component.addressUuid = undefined;
        component.isProjectAddressVisible = true;
        component.projectForm = <any>{ valid: true, value: { projectUsers: [ "test@email.com" ] } };
        component.civicAddressComponent = { civicAddressForm: <any> {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'state',
              postalCode: 'postalCode'
            }
          }
        } as any;

        const expected = {
          address: 'address1',
          addressLine2: 'address2',
          city: 'city',
          country: 'country',
          state: 'state',
          postalCode: 'postalCode'
        } as AddressRequest;

        isCreatedAddressSuccess = new Subject();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        const createAddressSpy = spyOn(projectsFacade, 'createAddress');
        spyOn(projectsFacade, 'editProject');
        projectsFacade.isCreatedAddressSuccess$ = isCreatedAddressSuccess.asObservable();
        spyOn(projectsFacade.isCreatedAddressSuccess$, 'pipe').and.returnValue(of({ uuid: 'address-uuid' }));

        isCreatedAddressSuccess.next(true);
        fixture.detectChanges();

        component.onUpdateEvent();

        expect(component.addressUuid).toEqual('address-uuid');
        expect(createAddressSpy).toHaveBeenCalledWith(expected);
      });

      it('should not create an address when the createAddress operation failed', () => {
        let isCreatedAddressFailure: Subject<any>;

        component.addressUuid = undefined;
        component.isProjectAddressVisible = true;
        component.projectForm = <any>{ valid: true };
        component.civicAddressComponent = { civicAddressForm: <any> {
            valid: true,
            value: {
              address1: 'address1',
              address2: 'address2',
              city: 'city',
              country: 'country',
              stateProvince: 'state',
              postalCode: 'postalCode'
            }
          }
        } as any;

        const expected = {
          address: 'address1',
          addressLine2: 'address2',
          city: 'city',
          country: 'country',
          state: 'state',
          postalCode: 'postalCode'
        } as AddressRequest;

        isCreatedAddressFailure = new Subject();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.isCreatedAddressFailure$ = isCreatedAddressFailure.asObservable();

        const createAddressSpy = spyOn(projectsFacade, 'createAddress');
        spyOn(projectsFacade.isCreatedAddressFailure$, 'pipe').and.returnValue(of({ errorMessage: 'error' }));
        const closePopUpSpy = spyOn(component, 'closePopUp');

        isCreatedAddressFailure.next(true);

        component.onUpdateEvent();

        expect(component.addressUuid).toEqual(undefined);
        expect(createAddressSpy).toHaveBeenCalledWith(expected);
        expect(closePopUpSpy).toHaveBeenCalled();
      });

      it('should get the data from the project form then call editProject. isNewProject=false', () => {
        const mockProject = {
          id: 'testId',
          name: 'testName',
          description: 'testDescription',
          startDate: 'testStartDate',
          endDate: 'testEndDate',
          licenseId: null,
        };
        const mockUsersToAdd = <any>[{ email: 'test@com', role: 'USER' }];
        const mockUsersToRemove = <any>[{ email: 'test2@com', role: 'USER' }];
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
        const getProjectSpy = spyOn(manageProjectService, 'getProjectFromForm').and.returnValue(mockProject);
        const addUserSpy = spyOn(component, 'getUsersToAdd').and.returnValue(mockUsersToAdd);
        const removeUserSpy = spyOn(component, 'getUsersToRemove').and.returnValue(mockUsersToRemove);
        spyOn(component, 'closePopUp').and.returnValue();

        const projectsFacade = TestBed.inject(ProjectsFacade);
        const editProjectSpy = spyOn(projectsFacade, 'editProject');

        const expectedSaveConfig: SaveProjectConfig = {
          project: mockProject,
          usersToAdd: mockUsersToAdd,
          usersToRemove: mockUsersToRemove,
          currentUserRole: 'TEST_ADMIN',
        };

        component.projectForm = <any>{
          invalid: false,
          reset() {},
        };

        component.onUpdateEvent();

        expect(getProjectSpy).toHaveBeenCalled();
        expect(addUserSpy).toHaveBeenCalledWith(false);
        expect(removeUserSpy).toHaveBeenCalled();
        expect(editProjectSpy).toHaveBeenCalledWith(expectedSaveConfig);
      });

      describe('handle submit result: project status success or error', () => {
        [ProjectStatus.CreateProjectSuccess, ProjectStatus.EditProjectSuccess].forEach((projStatus) => {
          it(`should hide spinner, close popup, and set form submitted to true if project status is ${ProjectStatus[projStatus]}`, () => {
            const manageProjectService = TestBed.inject(ManageProjectService);
            spyOn(manageProjectService, 'getProjectFromForm');
            spyOn(component, 'getUsersToAdd');
            spyOn(component, 'getUsersToRemove');
            const closeSpy = spyOn(component, 'closePopUp');
            component.isNewProject = false;

            const projectsFacade = TestBed.inject(ProjectsFacade);
            spyOn(projectsFacade, 'editProject');
            projectsFacade.projectStatus$ = of(projStatus);
            fixture.detectChanges();

            component.projectForm = <any>{ invalid: false, reset() {} };
            component.isFormSubmitted = true;
            component.showSpinner = true;
            component.selectedProject = <any>{ currentUserRole: 'test' };

            component.onUpdateEvent();

            expect(component.showSpinner).toEqual(false);
            expect(component.isFormSubmitted).toEqual(false);
            expect(closeSpy).toHaveBeenCalled();
          });
        });

        [ProjectStatus.CreateProjectFailed, ProjectStatus.EditProjectFailed].forEach((projStatus) => {
          it(`should hide spinner but leave popup open and form status unsubmitted if project status is ${ProjectStatus[projStatus]}`, () => {
            const manageProjectService = TestBed.inject(ManageProjectService);
            spyOn(manageProjectService, 'getProjectFromForm');
            spyOn(component, 'getUsersToAdd');
            spyOn(component, 'getUsersToRemove');
            const closeSpy = spyOn(component, 'closePopUp');
            component.isNewProject = false;

            const projectsFacade = TestBed.inject(ProjectsFacade);
            spyOn(projectsFacade, 'editProject');
            projectsFacade.projectStatus$ = of(projStatus);
            fixture.detectChanges();

            component.projectForm = <any>{ invalid: false, reset() {} };
            component.isFormSubmitted = true;
            component.showSpinner = true;
            component.selectedProject = <any>{ currentUserRole: 'test' };

            component.onUpdateEvent();

            expect(component.showSpinner).toEqual(false);
            expect(component.isFormSubmitted).toEqual(true);
            expect(closeSpy).not.toHaveBeenCalled();
          });
        });

        it(`should NOT hide spinner or close popup or set form submitted value if project status is not a sucess or failed status`, () => {
          const manageProjectService = TestBed.inject(ManageProjectService);
          spyOn(manageProjectService, 'getProjectFromForm');
          spyOn(component, 'getUsersToAdd');
          spyOn(component, 'getUsersToRemove');
          const closeSpy = spyOn(component, 'closePopUp');
          component.isNewProject = false;

          const projectsFacade = TestBed.inject(ProjectsFacade);
          spyOn(projectsFacade, 'editProject');
          projectsFacade.projectStatus$ = of(null);
          fixture.detectChanges();

          component.projectForm = <any>{ invalid: false, reset() {} };
          component.isFormSubmitted = true;
          component.showSpinner = true;
          component.selectedProject = <any>{ currentUserRole: 'test' };

          component.onUpdateEvent();

          expect(component.showSpinner).toEqual(true);
          expect(component.isFormSubmitted).toEqual(true);
          expect(closeSpy).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('closePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      component.projectForm = <any>{ reset: function () {} };
      component.emailInput = <any>{ reset() {} };
      component.selectedProjectUsers = <any>['blah@aol.com'];

      spyOn(component.emailInput, 'reset');
      spyOn(component.close, 'emit');
      spyOn(component.projectForm, 'reset');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalled();
      expect(component.projectForm.reset).toHaveBeenCalled();
      expect(component.emailInput.reset).toHaveBeenCalled();
      expect(component.selectedProjectUsers).toEqual([]);
    });

    it('should be called when the popup is hidden', () => {
      component.projectForm = <any>{ reset: function () {} };
      component.emailInput = <any>{ reset() {} };
      component.selectedProjectUsers = <any>['blah@aol.com'];

      spyOn(component.emailInput, 'reset');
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
      ];
      const users = component.getUsersForView(mockUsers);

      expect(users.length).toEqual(2);
      expect(users.includes('r2d2@aol.com')).toBeTruthy();
      expect(users.includes('bender@aol.com')).toBeTruthy();
    });
  });

  describe('getUsersToAdd()', () => {
    [undefined, { emails: undefined }, { emails: [] }].forEach((formUsersValue) => {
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
        projectUsers: { emails: ['number5@aol.com', 'sonny@aol.com'] },
      };
      component.projectForm.setValue(mockFormData);

      const expected = <any>[
        { email: 'number5@aol.com', role: 'USER' },
        { email: 'sonny@aol.com', role: 'USER' },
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
        projectUsers: { emails: ['sonny@aol.com', 'gurenlagann@aol.com'] },
      };
      component.projectForm.setValue(mockFormData);

      const expected = <any>[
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
        projectUsers: { emails: ['hal9000@aol.com', 'bender@aol.com'] },
      };
      component.projectForm.setValue(mockFormData);
      component.currentUserId = 'abc42';

      const expected = <any>[
        { id: 'asdf30', email: 'r2d2@aol.com' },
        { id: 'asdf50', email: 'GurenLagann@aol.com' },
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
