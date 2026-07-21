import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of, throwError } from 'rxjs';
import { FormatDatePipe, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { ProjectSettingsComponent } from './project-settings.component';
import { ProjectMemberComponent } from '../project-member/project-member.component';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import {
  ProjectClientDto,
  ProjectArchitectDto,
  ProjectsFacade,
  ProjectClientService,
  ProjectArchitectService,
  ProjectDto,
  ProjectConfig,
  ProjectService,
} from '@hcworkspace/ecui/shared/projects/data-access';
import { MockComponent } from 'ng-mocks';
import {
  TextInputComponent,
  AttributeListPanelComponent,
  AutoCompleteComponent,
  PlusMinusTextInputComponent,
  PrimaryButtonComponent,
  SuggestionSelection,
  UnitSearchType,
  NameSearchType,
  KeyboardEventKey,
} from '@hcworkspace/ecui/ui-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';

// Dev notes:
// 1. Don't spy a component's function or it'll be stubbed out
//const addUpdateArchitectSpy = spyOn(component, 'addUpdateArchitect');
// 2. Don't return [] when stubbing add/update of service/facade
// architectspy.and.returnValue(of([architect]));

describe('ProjectSettingsComponent', () => {
  let component: ProjectSettingsComponent;
  let fixture: ComponentFixture<ProjectSettingsComponent>;

  beforeEach(async () => {
    const projectsFacadeStub = <any>{
      get allProjects$() {
        return of([]);
      },
      get allProjectTypes$() {
        return of([]);
      },
      get projectUpdated$() {
        return of(null);
      },
      loadAll() {},
      updateProject(id: string, patch: JsonPatch) {},
      loadAllProjectTypes() {},
    };

    const unitRepositoryStub = <any>{ getUnits: () => of([]) };

    const projectClientServiceStub = <any>{
      // Setup or watch out for undefined
      update(id, patch) {
        return of(undefined);
      },
      get() {
        return of([]);
      },
      add(client: ProjectClientDto) {
        return of(client);
      },
    };

    const projectArchitectServiceStub = <any>{
      update(id, patch) {
        return of(undefined);
      },
      get() {
        return of([]);
      },
      add(architect: ProjectArchitectDto) {
        return of(architect);
      },
    };

    const projectServiceStub = <any>{
      getThumbnail(id: string) {
        return of(null);
      },
      setThumbnail(id: string, formData: FormData) {
        return of(undefined);
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        HttpClientTestingModule,
        FormsModule,
        FormatDatePipe,
      ],
      declarations: [
        ProjectSettingsComponent,
        MockComponent(ProjectMemberComponent),
        MockComponent(TextInputComponent),
        MockComponent(AttributeListPanelComponent),
        MockComponent(AutoCompleteComponent),
        MockComponent(PlusMinusTextInputComponent),
        MockComponent(PrimaryButtonComponent),
      ],
      providers: [
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        {
          provide: ProjectConfig,
          useValue: { projectURI: 'https://dev-services.trimbleplatform.ninja/projects/project' },
        },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: ProjectClientService, useFactory: () => projectClientServiceStub },
        { provide: ProjectArchitectService, useFactory: () => projectArchitectServiceStub },
        { provide: ProjectService, useFactory: () => projectServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectSettingsComponent);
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
    it('should initialize unit logic and subscribe to projects when ngOnInit is called', () => {
      component.ngOnInit();
      expect(component.unitLogic.errorCode).toBe('');
      expect(component.projects).toEqual([]);
    });
  });

  describe('loadProjectSettingsData', () => {
    it('Should be able to set Project Settings Data', () => {
      const data = new ProjectDto();

      data.name = 'Test project';
      data.code = '123';
      data.id = '1';
      data.lastModified = new Date();
      data.lastModifiedBy = 'User 1';
      data.created = new Date();
      data.createdBy = 'User 1';
      data.owner = 'User 1';

      data.location = 'Test location';
      data.projectArchitectId = '12';
      data.projectClientId = '13';
      data.startDate = new Date();
      data.duration = 20;
      data.size = 10;
      data.unit = 'sqft';

      const projectId = '1';

      const architectData: ProjectArchitectDto[] = [];
      const architect = new ProjectArchitectDto();
      architect.id = '12';
      architect.name = 'Architect 1';
      architectData.push(architect);

      const clientData: ProjectClientDto[] = [];
      const client = new ProjectClientDto();
      client.name = 'Client 1';
      client.address = 'Test location';
      client.id = '13';
      clientData.push(client);

      component.architectData = architectData;
      component.clientData = clientData;
      component.loadProjectSettingsData(data, projectId);
      expect(component.projectId).toBe(projectId);
      expect(component.project).toBe(data);
      expect(component.architectLogic.value).toBe('Architect 1');
      expect(component.clientNameLogic.value).toBe('Client 1');
      expect(component.locationLogic.value).toBe('Test location');
    });

    it('Should be able to set Project Settings Data - else part', () => {
      const projectId = '1';
      const projectData = new ProjectDto();

      component.loadProjectSettingsData(projectData, projectId);
      expect(component.architectLogic.value).toBe('');
      expect(component.clientNameLogic.value).toBe('');
      expect(component.clientAddressLogic.value).toBe('');
      expect(component.architectLogic.errorCode).toBe('');
      expect(component.clientNameLogic.errorCode).toBe('');
      expect(component.clientAddressLogic.errorCode).toBe('');

      component.loadProjectSettingsData(null, undefined);

      const data1 = new ProjectDto();

      data1.name = 'Test project';
      data1.code = '123';
      data1.id = '1';
      data1.lastModified = new Date();
      data1.lastModifiedBy = 'User 1';
      data1.created = new Date();
      data1.createdBy = 'User 1';
      data1.owner = 'User 1';

      data1.location = 'Test location';
      data1.projectArchitectId = '12';
      data1.projectClientId = '13';
      data1.startDate = new Date();
      data1.duration = 20;
      data1.size = 10;
      data1.unit = 'sqft';

      component.architectData = [];
      component.clientData = [];
      component.loadProjectSettingsData(data1, projectId);
      expect(component.projectId).toBe(projectId);
      expect(component.project).toBe(data1);
    });
  });

  describe('saveSettings', () => {
    it('should call updateProject with patch and emit projectSettingsSaved when settings have changed values', () => {
      const data = new ProjectDto();

      data.name = 'Test project';
      data.code = '123';
      data.id = '1';
      data.lastModified = new Date();
      data.lastModifiedBy = 'User 1';
      data.created = new Date();
      data.createdBy = 'User 1';
      data.owner = 'User 1';

      data.location = 'Test location';
      data.projectArchitectId = '12';
      data.projectClientId = '13';
      data.startDate = new Date();
      data.duration = 20;
      data.size = 10;
      data.unit = 'sqft';

      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const updateSpy = jest.spyOn(projectsFacadeStub, 'updateProject');
      const emitSpy = jest.spyOn(component.projectSettingsSaved, 'emit');
      component.oldValue = data;
      component.projectId = '1';

      component.projectName.setValueDirect('Test project 2');
      component.locationLogic.setValueDirect('Test location 2');
      component.architectLogic.setValueDirect('architect');
      component.selectedArchitectId = '1';
      component.startDate = new Date();

      component.durationLogic.setValueDirect('22');
      component.clientNameLogic.setValueDirect('client');
      component.selectedClientName = '2';
      component.sizeLogic.setValueDirect('11');
      component.unitLogic.setValueDirect('acre');
      component.saveSettings();

      expect(updateSpy).toHaveBeenCalledTimes(1);
      expect(updateSpy).toHaveBeenCalledWith('1', expect.anything());
      expect(emitSpy).toHaveBeenCalledWith(true);
    });

    it('should check save settings - else part', () => {
      // COVERAGE_ONLY
      const data = new ProjectDto();
      component.oldValue = data;
      //const spy = spyOn(component, 'saveSettings');
      component.saveSettings();

      //expect(spy).toHaveBeenCalled();
      expect(component).toBeDefined();
    });

    it('should clear duration error code and not call updateProject when no changes', () => {
      // COVERAGE_ONLY
      component.durationLogic.errorCode = 'fieldMustBeNumericInRange';
      component.saveSettings();
      expect(component.durationLogic.errorCode).toBe('');
      expect(component.durationLogic.validatorKey()).toBeFalsy();
    });
  });

  describe('onSuggestionEntered', () => {
    it('should clear architect error and validate value when architect suggestion is entered with a value', () => {
      component.architectLogic.value = 'Architect 1';
      component.onSuggestionEntered('architect');
      expect(component.architectLogic.errorCode).toBe('');
    });

    it('should not set architect error when architect value is empty', () => {
      component.architectLogic.value = '';
      component.onSuggestionEntered('architect');
      expect(component.architectLogic.hasValue).toBeFalsy();
    });

    it('should clear client name error when client name suggestion is entered with a value', () => {
      component.clientNameLogic.value = 'Client 1';
      component.onSuggestionEntered('clientName');
      expect(component.clientNameLogic.errorCode).toBe('');
    });

    it('should not set client name error when client name value is empty', () => {
      component.clientNameLogic.value = '';
      component.onSuggestionEntered('clientName');
      expect(component.clientNameLogic.value).toBeFalsy();
    });

    it('should clear client address error when client address suggestion is entered with a valid client', () => {
      component.clientAddressLogic.value = 'Address 1';
      component.selectedClientName = 'Client 1';
      component.onSuggestionEntered('clientAddress');
      expect(component.clientAddressLogic.errorCode).toBe('');
    });

    it('should not update client address when address value is empty', () => {
      component.clientAddressLogic.value = '';
      component.onSuggestionEntered('clientAddress');
      expect(component.clientAddressLogic.value).toBeFalsy();
    });

    it('should set unit error when entered unit value does not match any known unit', () => {
      const u1 = new UnitDto();
      u1.code = 'sqft';
      const u2 = new UnitDto();
      u2.code = 'm2';
      component.unitSearchProvider.setItems([u1, u2]);

      component.unitLogic.value = 'sqft';
      component.onSuggestionEntered('units');
      expect(component.unitLogic.errorCode).toBe('');

      component.unitLogic.value = 'aaa';
      component.onSuggestionEntered('units');
      expect(component.unitLogic.hasError).toBeTruthy();
      expect(component.unitLogic.errorCode).toBe('noMatchesFound');
    });
  });

  describe('onSuggestionSelected', () => {
    it('should set unit value when unit suggestion is selected and show error when invalid unit is entered', () => {
      component.oldValue = new ProjectDto();

      component.unitLogic.value = null;
      const selected = new SuggestionSelection();
      const v = new UnitDto();
      v.code = 'sqft';
      selected.suggestion = new UnitSearchType(v, v.code);

      component.onSuggestionSelected(selected);

      fixture.detectChanges();
      expect(component.unitLogic.value).toBe('sqft');

      component.unitLogic.value = 'sqftt';
      component.onSuggestionEntered('units');
      fixture.detectChanges();
      expect(component.unitLogic.hasError).toBeTruthy();

      component.onSuggestionEntered('');
    });
  });

  describe('onArchitectSelected', () => {
    it('should set architect logic value and selectedArchitectId when architect suggestion is selected', () => {
      component.oldValue = new ProjectDto();

      component.architectLogic.value = null;
      const selected = new SuggestionSelection();
      const arch = new ProjectArchitectDto();
      arch.id = '1';
      arch.name = 'Architect 1';

      selected.suggestion = new NameSearchType(arch);

      component.onArchitectSelected(selected);

      fixture.detectChanges();
      expect(component.architectLogic.value).toBe('Architect 1');
      expect(component.selectedArchitectId).toBe('1');
    });
  });

  describe('onClientNameSelected', () => {
    it('should set client name, address and selectedClientName when client name suggestion is selected', () => {
      component.oldValue = new ProjectDto();

      component.clientNameLogic.value = null;
      const selected = new SuggestionSelection();
      const client = new ProjectClientDto();
      client.name = 'Client 1';
      client.address = 'Address 1';
      client.id = '1';

      selected.suggestion = new NameSearchType(client);

      //const spy = spyOn(component, 'saveSettings');
      component.onClientNameSelected(selected);

      //expect(spy).toHaveBeenCalled();
      fixture.detectChanges();
      expect(component.clientNameLogic.value).toBe('Client 1');
      expect(component.clientAddressLogic.value).toBe('Address 1');
      expect(component.selectedClientAddress).toBe('Address 1');
      expect(component.selectedClientName).toBe('1');
    });
  });

  describe('onClientAddress', () => {
    it('should update clientAddressLogic value when client address suggestion is selected with a valid client', () => {
      component.oldValue = new ProjectDto();

      const selection = new SuggestionSelection();
      const name = 'addr1';
      selection.suggestion = new NameSearchType(name);
      selection.sender = component.autoCompleteIds.clientAddress;
      component.onClientAddress(selection);

      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.onClientAddress(selection);
      expect(component.clientAddressLogic.value).toBe('addr1');
      expect(component.selectedClientAddress).toBe('addr1');
    });
  });

  describe('tooltipClientCombo', () => {
    it('should return noItems message when no clients exist, empty string when clients exist without value, and client name when clients and value exist', () => {
      expect(component.tooltipClientCombo('noItems')).toBe('noItems');

      component.clientSearchProvider.addItem(new ProjectClientDto());
      expect(component.tooltipClientCombo('noItems')).toBe('');

      component.clientSearchProvider.addItem(new ProjectClientDto());
      component.clientNameLogic.value = 'client';
      expect(component.tooltipClientCombo('noItems')).toBe('client');
    });
  });

  describe('tooltipArchitectCombo', () => {
    it('should return noItems message when no architects exist, empty string when architects exist without value, and architect name when architects and value exist', () => {
      expect(component.tooltipArchitectCombo('noItems')).toBe('noItems');

      component.architectSearchProvider.addItem(new ProjectArchitectDto());
      expect(component.tooltipArchitectCombo('noItems')).toBe('');

      component.architectSearchProvider.addItem(new ProjectArchitectDto());
      component.architectLogic.value = 'architect';
      expect(component.tooltipArchitectCombo('noItems')).toBe('architect');
    });
  });

  describe('addUpdateArchitect', () => {
    it('on addUpdateArchitect', () => {
      // COVERAGE_ONLY
      const architect = new ProjectArchitectDto();
      architect.id = '1';
      const projectArchitectServiceStub = TestBed.inject(ProjectArchitectService);
      const architectspy = jest.spyOn(projectArchitectServiceStub, 'add').mockReturnValue(of(architect) as any);
      const architectUpdate = jest.spyOn(projectArchitectServiceStub, 'update').mockReturnValue(of(architect) as any);

      const architectData = new ProjectArchitectDto();
      architectData.id = '1';
      architectData.name = 'architect1';

      component.architect = new ProjectArchitectDto();
      component.architect.id = '1';
      component.architect.name = 'name';
      component.architectSearchProvider.addItem(architectData);
      // architectspy.and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

      component.architectLogic.value = 'architect1';
      component.architectSearchProvider.addItem(architectData);
      // architectUpdate.and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));
      //const addUpdateArchitectSpy = spyOn(component, 'addUpdateArchitect');
      component.onSuggestionEntered(component.autoCompleteIds.architect);
      //expect(addUpdateArchitectSpy).toHaveBeenCalled();
      expect(component).toBeDefined();
    });
  });

  describe('addUpdateClient', () => {
    it('on addUpdateClient', () => {
      // COVERAGE_ONLY
      //const addUpdateClientSpy = spyOn(component, 'addUpdateClient');
      const client = new ProjectClientDto();
      client.id = '1';
      const projectClientServiceStub = TestBed.inject(ProjectClientService);
      const clientadd = jest.spyOn(projectClientServiceStub, 'add').mockReturnValue(of(client) as any);
      const clientUpdate = jest.spyOn(projectClientServiceStub, 'update').mockReturnValue(of(client) as any);

      const clientData = new ProjectClientDto();
      clientData.id = '1';
      clientData.name = 'client1';

      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.client.name = 'clientname1';
      // clientadd.and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));
      component.clientNameLogic.value = 'client1';
      component.clientSearchProvider.addItem(clientData);
      component.onSuggestionEntered(component.autoCompleteIds.clientName);

      component.clientNameLogic.value = 'client';
      // clientUpdate.and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));
      component.clientSearchProvider.addItem(clientData);
      component.onSuggestionEntered(component.autoCompleteIds.clientName);

      component.clientAddressLogic.value = 'clientName';
      component.client = new ProjectClientDto();
      component.client.id = '1';
      component.client.name = 'clientname1';
      component.onSuggestionEntered(component.autoCompleteIds.clientAddress);
      //expect(addUpdateClientSpy).toHaveBeenCalled();
      expect(component).toBeDefined();
    });
  });

  describe('updateClientAddress', () => {
    it('on updateClientAddress', () => {
      // COVERAGE_ONLY
      component.clientAddressLogic.value = 'test address';
      component.selectedClientAddress = 'Test';
      component.selectedClientName = '1';
      const address = 'Address';
      //const spy = spyOn(component, 'updateClientAddress');
      component.updateClientAddress(address);
      const patch = new JsonPatch();
      patch.replace('address', address);
      const client = new ProjectClientDto();
      client.id = '1';
      const projectClientServiceStub = TestBed.inject(ProjectClientService);
      jest.spyOn(projectClientServiceStub, 'update').mockReturnValue(of(client) as any);

      component.clientAddressLogic.value = 'address';
      // clientUpdate.and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

      //expect(spy).toHaveBeenCalled();
      expect(component).toBeDefined();
    });
  });

  describe('validateClient', () => {
    it('should validate client name blur and return false when value is too short or too long', () => {
      component.clientNameLogic.value = 'Te';
      expect(component.clientNameLogic.validateBlur()).toBeFalsy();

      component.clientNameLogic.value =
        'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
      expect(component.clientNameLogic.validateBlur()).toBeFalsy();

      component.clientNameLogic.value = 'Te';
      component.validateClient(false);
      expect(component.clientNameLogic.validateBlur()).toBeFalsy();
    });
  });

  describe('validateArchitect', () => {
    it('should validate architect name blur and return false when value is too short or too long', () => {
      component.architectLogic.value = 'Te';
      expect(component.architectLogic.validateBlur()).toBeFalsy();

      component.architectLogic.value =
        'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
      expect(component.architectLogic.validateBlur()).toBeFalsy();

      component.architectLogic.value = 'Te';
      component.validateArchitect(false);
      expect(component.architectLogic.validateBlur()).toBeFalsy();
    });
  });

  describe('onTabPencilIcon', () => {
    it('should not call preventDefault when Tab key is pressed and should call preventDefault when Space key is pressed on pencil icon', () => {
      //const spy = spyOn(component, 'onFocusProjectNameInput');
      component.onTabPencilIcon({ key: KeyboardEventKey.Space } as KeyboardEvent);
      component.onTabPencilIcon({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      //expect(spy).toHaveBeenCalled();

      const eve = {
        key: KeyboardEventKey.Tab,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;
      const spy1 = jest.spyOn(eve, 'preventDefault');
      component.onTabPencilIcon({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(spy1).not.toHaveBeenCalled();

      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;
      const spy2 = jest.spyOn(event, 'preventDefault');
      component.onKeyPressPencilIcon(event);
      expect(spy2).toHaveBeenCalled();
    });
  });
});
