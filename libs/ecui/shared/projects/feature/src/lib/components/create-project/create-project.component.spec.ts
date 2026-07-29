import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { CreateProjectComponent } from './create-project.component';
import { ConnectLicense } from './connect-license';
import { InvitePersonsComponent } from './InvitePersonsComponent';
import { SearchPersonComponent } from './SearchPersonComponent';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { WizardHelper } from './WizardHelper';
import { UnitOfMeasureAndMetadata, UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable, of, throwError } from 'rxjs';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ProjectsFacade,
  ProjectArchitectService,
  ProjectClientService,
  ProjectTypeDto,
  ProjectDto,
  ProjectArchitectDto,
  ProjectClientDto,
  ProjectConfig,
} from '@hcworkspace/ecui/shared/projects/data-access';
import { MockComponent } from 'ng-mocks';
import {
  TextInputComponent,
  BsComboBoxComponent,
  PrimaryButtonComponent,
  SpinnerComponent,
  CreationWizardComponent,
  InputLabelComponent,
  SuggestionSelection,
  UnitSearchType,
  NameSearchType,
  PlaceSearchType,
  TextInputLogic,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';

// Dev notes:
// 1. Don't return [] when stubbing add/update of service/facade
// architectspy.and.returnValue(of([architect]));

describe('CreateProjectComponent', () => {
  let component: CreateProjectComponent;
  let fixture: ComponentFixture<CreateProjectComponent>;

  const u1 = new UnitDto();
  u1.name = 'sqft';
  u1.code = 'sqft';
  const u2 = new UnitDto();
  u1.name = 'm2';
  u2.code = 'm2';

  const units = new UnitOfMeasureAndMetadata();
  units.uom = new Array<UnitDto>();
  units.uom.push(u1);
  units.uom.push(u2);

  beforeEach(async () => {
    const authFacadeStub = {
      get sessionToken$() {
        return of({ email: 'user1@example.com', name: 'user1' });
      },
    };

    const projectsFacadeStub = <any>{
      get allProjectTypes$() {
        return of([]);
      },
      get connectLicenses$() {
        return of([new ConnectLicense('1', 'Trimble')]);
      },
      get createdProject$() {
        return of(undefined);
      },
      get getCreateProjectError$() {
        return of(undefined);
      },
      loadAll() {},
      loadAllProjectTypes() {},
      loadConnectLicenses() {},
      loadConnectLicenses1() {},
      clearProject() {},
      createProject() {},
    };

    const unitRepositoryStub = <any>{
      getUnits: () => of([]),
      getBaseLengthUnit: () => {
        return 'ft';
      },
      getBaseAreaUnit: () => {
        return 'sqft';
      },
    };

    const routerStub = {
      navigate: () => {
        return false;
      },
    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        WjInputModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [
        CreateProjectComponent,
        MockComponent(InvitePersonsComponent),
        MockComponent(SearchPersonComponent),
        MockComponent(TextInputComponent),
        MockComponent(BsComboBoxComponent),
        MockComponent(PrimaryButtonComponent),
        MockComponent(SpinnerComponent),
        MockComponent(CreationWizardComponent),
        MockComponent(InputLabelComponent),
      ],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        {
          provide: ProjectConfig,
          useValue: { projectURI: 'https://dev-services.trimbleplatform.ninja/projects/project' },
        },
        {
          provide: ProjectArchitectService,
          useFactory: () => ({ get: () => of([]), add: (value: unknown) => of(value), update: () => of({}) }),
        },
        {
          provide: ProjectClientService,
          useFactory: () => ({ get: () => of([]), add: (value: unknown) => of(value), update: () => of({}) }),
        },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        provideZoneChangeDetection(),
      ],
    })
      .compileComponents()
      .then(() => console.log('Compiled create-project'));
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.ngOnDestroy();
    TestBed.resetTestingModule();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should load project types, connect licenses and architect and client providers when initialized', () => {
      const projectTypes = new ProjectTypeDto();
      projectTypes.name = 'new';
      projectTypes.id = '1';
      const projectTypesArray = [];
      projectTypesArray.push(projectTypes);
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      jest
        .spyOn(projectsFacadeStub, 'allProjectTypes$', 'get')
        .mockReturnValue(of([projectTypes]) as Observable<ProjectTypeDto[]>);
      jest.spyOn(projectsFacadeStub, 'connectLicenses$', 'get').mockReturnValue(of([]) as any);

      const project = new ProjectDto();
      project.id = '1';
      jest.spyOn(projectsFacadeStub, 'createdProject$', 'get').mockReturnValue(of(project) as Observable<ProjectDto>);

      const architect = new ProjectArchitectDto();
      architect.id = '1';
      architect.name = 'new';
      const projectArchitectStub = TestBed.inject(ProjectArchitectService);
      const architecture = jest
        .spyOn(projectArchitectStub, 'get')
        .mockReturnValue(of([architect]) as Observable<ProjectArchitectDto[]>);
      const client = new ProjectClientDto();
      client.id = '1';
      client.name = 'client';
      const projectClientStub = TestBed.inject(ProjectClientService);
      const clientSpy = jest
        .spyOn(projectClientStub, 'get')
        .mockReturnValue(of([client]) as Observable<ProjectClientDto[]>);

      const routerStub = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(routerStub, 'navigate');

      component.ngOnInit();

      expect(component.projectTypes).toBeDefined();
      expect(component.projectTypes.length).toBeGreaterThan(0);
      expect(component.connectLicenses).toBeDefined();
      expect(component.architectSearchProvider.hasItems).toBeTruthy();
      expect(component.clientSearchProvider.hasItems).toBeTruthy();
      expect(navigateSpy).toHaveBeenCalledWith([`/projects/${project.id}`]);

      architecture.mockReturnValue(throwError('error') as any);
      clientSpy.mockReturnValue(throwError('error') as any);

      component.ngOnInit();
      expect(component.architectSearchProvider.hasItems).toBeTruthy();
      expect(component.clientSearchProvider.hasItems).toBeTruthy();
    });

    it('should show error snackbar and navigate to projects list when project creation fails', fakeAsync(() => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacadeStub, 'getCreateProjectError$', 'get').mockReturnValue(of({ message: 'error' }) as any);

      const routerStub = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(routerStub, 'navigate');

      const snackbarService = TestBed.inject(SnackbarService);
      const showSpy = jest.spyOn(snackbarService, 'show');

      component.ngOnInit();
      tick(1200);
      expect(showSpy).toHaveBeenCalledTimes(1);
      expect(component.creating).toBeFalsy();
      expect(navigateSpy).toHaveBeenCalledWith([`/projects`]);
    }));
  });

  describe('onSuggestionSelected', () => {
    it('should clear unit error when valid unit suggestion is selected', () => {
      const selection = new SuggestionSelection();
      const v = new UnitDto();
      v.name = 'sqft';
      v.code = 'sqft';
      selection.suggestion = new UnitSearchType(v, v.code);
      component.unitSearchProvider.setItems([u1, u2]);

      component.onSuggestionSelected(selection);
      expect(component.unitLogic.hasError).toBeFalsy();
    });
  });

  describe('onSuggestionEntered', () => {
    it('should update architect, client and address fields when valid suggestions are entered', () => {
      component.architectLogic.value = 'arch1';
      const dto1 = new ProjectArchitectDto();
      dto1.name = component.architectLogic.value;

      const stub1 = TestBed.inject(ProjectArchitectService);
      jest.spyOn(stub1, 'add').mockReturnValue(of(dto1) as Observable<ProjectArchitectDto>);

      component.onSuggestionEntered(component.autoCompleteIds.architect);
      expect(component.architect).toBeDefined();
      expect(component.architect.name).toBe('arch1');

      component.clientNameLogic.value = 'client1';
      const dto2 = new ProjectClientDto();
      dto2.name = component.clientNameLogic.value;
      dto2.id = '1';

      const stub2 = TestBed.inject(ProjectClientService);
      jest.spyOn(stub2, 'add').mockReturnValue(of(dto2) as Observable<ProjectClientDto>);

      component.onSuggestionEntered(component.autoCompleteIds.clientName);
      expect(component.client).toBeDefined();
      expect(component.client.name).toBe('client1');

      expect(component.tooltipAddress).toBe('');
      component.clientAddressLogic.value = 'address1';
      component.onSuggestionEntered(component.autoCompleteIds.clientAddress);
      expect(component.tooltipAddress).toBe(component.clientAddressLogic.value);

      component.unitLogic.value = 'sqft';
      component.onSuggestionEntered(component.autoCompleteIds.units);
    });

    it('should handle service errors gracefully when adding architect or client fails', () => {
      component.architectLogic.value = 'arch1';
      const stub1 = TestBed.inject(ProjectArchitectService);
      jest.spyOn(stub1, 'add').mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);

      component.onSuggestionEntered(component.autoCompleteIds.architect);
      expect(component.architect).toBeDefined();

      component.clientNameLogic.value = 'client1';
      const stub2 = TestBed.inject(ProjectClientService);
      jest.spyOn(stub2, 'add').mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);

      component.onSuggestionEntered(component.autoCompleteIds.clientName);
      expect(component.client).toBeDefined();

      jest.spyOn(stub2, 'update').mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);
      component.clientAddressLogic.value = 'address1';
      component.client = new ProjectClientDto();
      component.client.id = '1';

      component.onSuggestionEntered(component.autoCompleteIds.clientAddress);
    });

    xit('on Suggestion Entered', () => {
      component.onSuggestionEntered(undefined);
      component.onSuggestionEntered(component.autoCompleteIds.clientName);
      component.onSuggestionEntered(component.autoCompleteIds.clientAddress);
      component.onSuggestionEntered(component.autoCompleteIds.units);

      const architect = new ProjectArchitectDto();
      architect.id = '1';
      const projectArchitectStub = TestBed.inject(ProjectArchitectService);
      const architectspy = jest
        .spyOn(projectArchitectStub, 'add')
        .mockReturnValue(of(architect) as Observable<ProjectArchitectDto>);
      const architectUpdate = jest
        .spyOn(projectArchitectStub, 'update')
        .mockReturnValue(of(architect) as Observable<ProjectArchitectDto>);

      const client = new ProjectClientDto();
      client.id = '1';
      const projectClientStub = TestBed.inject(ProjectClientService);
      const clientadd = jest
        .spyOn(projectClientStub, 'add')
        .mockReturnValue(of(client) as Observable<ProjectClientDto>);
      const clientUpdate = jest
        .spyOn(projectClientStub, 'update')
        .mockReturnValue(of(client) as Observable<ProjectClientDto>);

      const clientData = new ProjectClientDto();
      clientData.id = '1';
      clientData.name = 'client1';

      const architectData = new ProjectArchitectDto();
      architectData.id = '1';
      architectData.name = 'architect1';

      component.architect = new ProjectArchitectDto();
      component.architect.id = '1';
      component.architect.name = 'name';
      component.architectSearchProvider.addItem(architectData);
      architectspy.mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);

      component.architectLogic.value = 'architect1';
      component.architectSearchProvider.addItem(architectData);
      architectUpdate.mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);
      component.onSuggestionEntered(component.autoCompleteIds.architect);

      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.client.name = 'clientname1';
      clientadd.mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);
      component.clientNameLogic.value = 'client1';
      component.clientSearchProvider.addItem(clientData);
      component.onSuggestionEntered(component.autoCompleteIds.clientName);

      component.clientNameLogic.value = 'client';
      clientUpdate.mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);
      component.clientSearchProvider.addItem(clientData);
      component.onSuggestionEntered(component.autoCompleteIds.clientName);

      component.clientAddressLogic.value = 'clientName';
      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.client.name = 'clientname1';
      const tooltip = component.tooltipAddress;
      component.onSuggestionEntered(component.autoCompleteIds.clientAddress);

      component.unitSearchProvider.setItems([u1, u2]);

      component.unitLogic.value = 'clientName';
      component.onSuggestionEntered(component.autoCompleteIds.units);
      expect(component.unitLogic.hasError).toBeTruthy();

      component.unitSearchProvider.setItems([u1, u2]);
      component.unitLogic.value = 'sqft';
      component.onSuggestionEntered(component.autoCompleteIds.units);
      expect(component.unitLogic.hasError).toBeFalsy();
    });
  });

  describe('next', () => {
    it('should advance step to 2 when on step 1 and create project when all fields are set on last step', () => {
      component.step = 1;
      component.next();
      expect(component.step).toBe(2);

      component.name.value = 'new';
      const name = component.toolTipProjectName;
      expect(name).toBe('new');
      component.next();

      component.name.value = 'project';
      component.code.value = '101';
      component.file = new File(new Array('new'), 'file.png');
      component.selectedProjectType = new ProjectTypeDto();
      component.selectedProjectType.id = '1';
      component.selectedLicense = new ConnectLicense('1', 'Trimble');

      component.locationLogic.value = 'india';
      component.architect = new ProjectArchitectDto();
      component.architect.id = '1';
      component.startDate = new Date();
      component.durationLogic.value = '12';
      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.sizeLogic.value = '10';
      component.unitLogic.value = 'sqft';

      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const spy = jest.spyOn(projectsFacadeStub, 'createProject');
      component.next();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(component.creating).toBeTruthy();

      component.name.value = 'project new';
      component.code.value = '1011';
      component.file = new File(new Array('new'), 'file1.png');
      component.startDate = undefined;
      component.durationLogic.value = '';
      component.unitLogic = undefined;

      component.next();

      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  describe('onLocationSelected', () => {
    it('should update location logic value when location is selected from suggestion', () => {
      component.unitSearchProvider.setItems([u1, u2]);
      const selection = new SuggestionSelection();
      const v = new UnitDto();
      v.code = 'india';
      selection.suggestion = new UnitSearchType(v, v.code);

      component.onLocationSelected(selection);
      expect(component.locationLogic.value).toBe('india');
    });
  });

  describe('onArchitectSelected', () => {
    it('should update architect logic value when architect is selected from suggestion', () => {
      //component.onArchitectSelected(undefined);

      const selection = new SuggestionSelection();
      const v = new ProjectArchitectDto();
      v.name = 'architect1';
      selection.suggestion = new NameSearchType(v);

      component.onArchitectSelected(selection);
      expect(component.architectLogic.value).toBe('architect1');
    });
  });

  describe('onClientNameSelected', () => {
    it('should update client name and address logic when client is selected from suggestion', () => {
      const selection = new SuggestionSelection();
      let client = new ProjectClientDto();
      client.name = 'client1';
      selection.suggestion = new NameSearchType(client);

      component.onClientNameSelected(selection);
      expect(component.clientNameLogic.value).toBe('client1');
      expect(component.clientAddressLogic.value).toBe('');

      client.address = 'new address';
      selection.suggestion = new NameSearchType(client);

      component.onClientNameSelected(selection);
      expect(component.clientAddressLogic.value).toBe(client.address);
    });
  });

  describe('onClientAddress', () => {
    it('should update client address logic when address is selected from suggestion', () => {
      const selection = new SuggestionSelection();
      const name = 'addr1';
      selection.suggestion = new PlaceSearchType(name);
      selection.sender = component.autoCompleteIds.clientAddress;
      component.onClientAddress(selection);

      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.onClientAddress(selection);
      expect(component.clientAddressLogic.value).toBe('addr1');
    });
  });

  describe('validateArchitectKey', () => {
    it('should return false and set fieldMustBeFewerChars error when architect name exceeds max length', () => {
      component.architectLogic = new TextInputLogic();
      component.architectLogic.value = 'architect 1';
      expect(component.validateArchitectKey()).toBeTruthy();

      // component.architectLogic.value = '{hi}';
      // expect(component.validateArchitectKey()).toBeFalsy();
      // expect(component.architectLogic.errorCode).toBe('fieldMustBeSpecial1');

      component.architectLogic.value =
        'abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz';
      expect(component.validateArchitectKey()).toBeFalsy();
      expect(component.architectLogic.errorCode).toBe('fieldMustBeFewerChars');
    });
  });

  describe('previous', () => {
    it('should decrement step when previous is called', () => {
      component.step = 1;
      component.previous();
      expect(component.step).toBe(0);
    });
  });

  describe('setFile', () => {
    it('should set file when a valid image file is provided via file input', () => {
      component.setFile({ target: {} });

      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      component.setFile({ target: { files: file } });
      expect(component.file).toBeDefined();
    });
  });

  describe('onDragOver', () => {
    it('should set drop effect to copy and prevent default when drag over occurs', () => {
      const event = { dataTransfer: { dropEffect: '' }, preventDefault: () => {} } as unknown as DragEvent;
      component.onDragOver(event);
      expect(event.dataTransfer.dropEffect).toBe('copy');
    });
  });

  describe('onDrop', () => {
    it('should set file when image is dropped and set unSupportedFile flag when non-image is dropped', () => {
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      const event = { dataTransfer: { dropEffect: '', files: file }, preventDefault: () => {} } as unknown as DragEvent;
      component.file = undefined;
      component.onDrop(event);
      expect(component.file).toBe(file[0]);
      expect(component.unSupportedFile).toBeFalsy();

      const file1: FileList = { [0]: new File(new Array('hi'), 'NewFile.doc'), length: 1, item: null };
      const event1 = {
        dataTransfer: { dropEffect: '', files: file1 },
        preventDefault: () => {},
      } as unknown as DragEvent;
      component.file = 'file';
      component.onDrop(event1);
      expect(component.unSupportedFile).toBeTruthy();
    });
  });

  describe('setImageFile', () => {
    it('should set file to null when no files provided, set file for valid image and flag unsupported for non-image', () => {
      component.setImageFile({ target: {} });
      expect(component.file).toBeNull();

      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      component.setImageFile({ target: { files: file } });
      expect(component.file).toBe(file[0]);
      expect(component.unSupportedFile).toBeFalsy();

      const file1: FileList = { [0]: new File(new Array('hi'), 'NewFile.doc'), length: 1, item: null };
      component.setImageFile({ target: { files: file1 } });
      expect(component.unSupportedFile).toBeTruthy();
    });
  });

  describe('projectTypeChanged', () => {
    it('should set selected project type when valid type id is provided', () => {
      component.projectTypeChanged(undefined);

      const projectType = new ProjectTypeDto();
      projectType.name = 'new';
      projectType.id = '1';
      component.projectTypes = [];
      component.projectTypes.push(projectType);

      component.projectTypeChanged('2');

      component.projectTypeChanged('1');
      expect(component.selectedProjectType).toBe(projectType);
    });
  });

  describe('licenseChanged', () => {
    it('should set selected license to highest maxProjects by default and update when license id is provided', () => {
      component.licenseChanged(undefined);

      const l1 = new ConnectLicense('2', 'MX Cloud', 5);
      const l2 = new ConnectLicense('1', 'Trimble', 9999);

      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacadeStub, 'connectLicenses$', 'get').mockReturnValue(of([l1, l2]) as any);
      component.ngOnInit();

      expect(component.selectedLicense.id).toBe(l2.id);
      component.licenseChanged('2');
      expect(component.selectedLicense.id).toBe(l1.id);
    });
  });

  describe('name', () => {
    it('should validate project name key constraints including length and special characters', () => {
      component.name.value = 'name';
      expect(WizardHelper.validateProjectNameKey(component.name)).toBeTruthy();
      expect(component.name.errorCode).toBe('');

      component.name.value =
        'This is a largest name to validate the maximum length allowed for name which is 150 characters. the length is not enough so adding some more to test that';
      expect(WizardHelper.validateProjectNameKey(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldMustBeFewerChars');

      component.name.value = 'name*?"<';
      expect(WizardHelper.validateProjectNameKey(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldMustBeSpecial3');

      component.name.value = 'name.';
      expect(WizardHelper.validateProjectNameKey(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldEndsWithDot');
    });

    it('should validate project name blur constraints including required, length, duplicates and special characters', () => {
      component.name.validateBlur();
      const projectTypes = new ProjectTypeDto();
      projectTypes.name = 'new';
      projectTypes.id = '1';
      const projectTypesArray = [];
      projectTypesArray.push(projectTypes);

      component.name.value = '';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldIsRequired');

      component.name.value = 'hiii';
      component.name.dirty = false;
      WizardHelper.validateProjectNameBlur(component.name);

      component.name.value = 'name ';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeTruthy();
      expect(component.name.errorCode).toBe('');

      component.name.value =
        'This is a largest name to validate the maximum length allowed for name which is 150 characters. the length is not enough so adding some more to test that';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldMustBeFewerChars');

      component.name.value = 'hi';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldMustBeMoreChars');

      component.name.value = 'name*?"<';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldMustBeSpecial3');

      component.name.value = 'new';
      component.name.errorCode = 'fieldMustBeSpecial3';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldMustBeSpecial3');

      component.projects = [];
      const project = new ProjectDto();
      project.id = '1';
      project.name = 'project1';
      component.projects.push(project);
      component.name.value = 'project11';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeTruthy();

      component.name.value = 'project1';
      expect(
        WizardHelper.validateProjectNameBlur(
          component.name,
          component.projects.map((p) => p.name)
        )
      ).toBeTruthy();
      expect(component.name.errorCode).toBe('projectNameAlreadyExists');

      component.name.value = 'Test.';
      expect(
        WizardHelper.validateProjectNameBlur(
          component.name,
          component.projects.map((p) => p.name)
        )
      ).toBeFalsy();
      expect(component.name.errorCode).toBe('fieldEndsWithDot');

      component.name.value = '  Sample  ';
      expect(WizardHelper.validateProjectNameBlur(component.name)).toBeTruthy();
      expect(component.name.value).toBe('Sample');
    });
  });

  describe('code', () => {
    it('should validate project code key constraints including length and special characters', () => {
      component.code.value = 'name';
      expect(WizardHelper.validateProjectCodeKey(component.code)).toBeTruthy();
      expect(component.code.errorCode).toBe('');

      component.code.value =
        'This is a largest code to validate the maximum length allowed for code which is 150 characters. the length is not enough so adding some more to test that';
      expect(WizardHelper.validateProjectCodeKey(component.code)).toBeFalsy();
      expect(component.code.errorCode).toBe('fieldMustBeFewerChars');

      component.code.value = 'name{}';
      expect(WizardHelper.validateProjectCodeKey(component.code)).toBeFalsy();
      expect(component.code.errorCode).toBe('fieldMustBeSpecial3');
    });
  });

  describe('locationLogic', () => {
    it('should validate location key constraints including max length', () => {
      component.locationLogic.value = 'location';
      expect(WizardHelper.validateLocationKey(component.locationLogic)).toBeTruthy();
      expect(component.locationLogic.errorCode).toBe('');

      component.locationLogic.value =
        'This is a largest locationLogic to validate the maximum length allowed for locationLogic which is 256 characters. the length is not enough so adding some more to test that. still thia is not enough for the validation so added some more words to get the total length';
      expect(WizardHelper.validateLocationKey(component.locationLogic)).toBeFalsy();
      expect(component.locationLogic.errorCode).toBe('fieldMustBeFewerChars');
    });
  });

  describe('validateArchitectBlur', () => {
    it('should validate architect name blur constraints including min and max length', () => {
      component.architectLogic.value = 'architect';
      expect(component.architectLogic.validatorBlur()).toBeTruthy();

      component.architectLogic.value = 'hi';
      expect(component.validateArchitectBlur()).toBeFalsy();

      component.architectLogic.value =
        'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
      expect(component.architectLogic.validateBlur()).toBeFalsy();

      component.architectLogic.value = 'hi';
      component.validateArchitect(false);
      expect(component.validateArchitectBlur()).toBeFalsy();
    });
  });

  describe('getInnerTextById', () => {
    it('should return question marks when element not found and empty string when element has no inner text', () => {
      const dummyElement = document.createElement('div');
      // JSDOM returns undefined for innerText on detached elements; mock it to return ''
      Object.defineProperty(dummyElement, 'innerText', { get: () => '', configurable: true });
      expect(component.getInnerTextById('id')).toBe('???');

      jest.spyOn(document, 'getElementById').mockReturnValue(dummyElement as any);
      expect(component.getInnerTextById('id')).toBe('');
    });
  });

  describe('tooltipArchitectCombo', () => {
    it('should return noItems message when no architects exist, empty string when no value and value when set', () => {
      expect(component.tooltipArchitectCombo('noItems')).toBe('noItems');

      component.architectSearchProvider.addItem(new ProjectArchitectDto());
      expect(component.tooltipArchitectCombo('noItems')).toBe('');

      component.architectSearchProvider.addItem(new ProjectArchitectDto());
      component.architectLogic.value = 'architect';
      expect(component.tooltipArchitectCombo('noItems')).toBe('architect');
    });
  });

  describe('validateClientNameBlur', () => {
    it('should validate client name blur constraints including min and max length', () => {
      component.clientNameLogic.value = 'name';
      expect(component.clientNameLogic.validateBlur()).toBeTruthy();

      component.clientNameLogic.value =
        'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
      expect(component.clientNameLogic.validateBlur()).toBeFalsy();

      component.clientNameLogic.value = 'Te';
      component.validateClient(false);
      expect(component.clientNameLogic.validateBlur()).toBeFalsy();
    });
  });

  describe('tooltipClientCombo', () => {
    it('should return noItems message when no clients exist, empty string when no value and value when set', () => {
      expect(component.tooltipClientCombo('noItems')).toBe('noItems');

      component.clientSearchProvider.addItem(new ProjectClientDto());
      expect(component.tooltipClientCombo('noItems')).toBe('');

      component.clientSearchProvider.addItem(new ProjectClientDto());
      component.clientNameLogic.value = 'client';
      expect(component.tooltipClientCombo('noItems')).toBe('client');
    });
  });

  describe('clickMinusEvent', () => {
    it('should validate project duration on minus click', () => {
      component.durationLogic.errorCode = 'fieldMustBeNumericInRange';
      component.clickMinusEvent();
      expect(component.durationLogic.errorCode).toBe('');
      expect(component.durationLogic.validatorKey()).toBeFalsy();
    });
  });

  describe('fileBrowse and fileRemove', () => {
    it('should not change file when browsing without a file and should clear file when fileRemove is called', () => {
      component.fileBrowse();
      expect(component.file).toBeUndefined();

      component.file = {};
      component.fileRemove();
      expect(component.file).toBeNull();
      expect(component.imgSrc).toBe('');
    });
  });
});
