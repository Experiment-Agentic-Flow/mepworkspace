import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import { of, throwError } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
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
  ProjectService
} from '@hcworkspace/ecui/shared/projects/data-access';
import { MockComponent } from 'ng-mocks';
import { 
  TextInputComponent, AttributeListPanelComponent, AutoCompleteComponent, PlusMinusTextInputComponent, PrimaryButtonComponent,
  SuggestionSelection, UnitSearchType, NameSearchType, KeyboardEventKey
} from '@hcworkspace/ecui/ui-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';

// Dev notes:
// 1. Don't spy a component's function or it'll be stubbed out
//const addUpdateArchitectSpy = spyOn(component, 'addUpdateArchitect');
// 2. Don't return [] when stubbing add/update of service/facade
// architectspy.and.returnValue(of([architect]));

//Skiping tests for now to avoid sporadic timeout error.
xdescribe('ProjectSettingsComponent', () => {
  let component: ProjectSettingsComponent;
  let fixture: ComponentFixture<ProjectSettingsComponent>;

  beforeEach(async() => {
    const projectsFacadeStub = <any>{
      get allProjects$() { return of([]); },
      get allProjectTypes$() { return of([]); },
      get projectUpdated$() { return of(null); },
      loadAll() {},
      updateProject(id: string, patch: JsonPatch) {},
      loadAllProjectTypes() {}
    };

    const unitRepositoryStub = <any>{ getUnits: () => of([]) };

    const projectClientServiceStub = <any>{
      // Setup or watch out for undefined
      update(id, patch) { return of(undefined);  },
      get() { return of([]); },
      add(client: ProjectClientDto) { return of(client); }
    };

    const projectArchitectServiceStub = <any>{
      update(id, patch) { return of(undefined); },
      get() { return of([]); },
      add(architect: ProjectArchitectDto) { return of(architect); }
    };

    const projectServiceStub = <any>{
      getThumbnail(id: string) { return of({size: 0, type: 'image/png'}); },
      setThumbnail(id: string, formData: FormData) { return of(undefined); }
    };

    console.log("Compiling project-settings")
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        WjInputModule,
        HttpClientTestingModule,
        FormsModule
      ],
      declarations: [
        FormatDatePipe,
        ProjectSettingsComponent,
        MockComponent(ProjectMemberComponent),
        MockComponent(TextInputComponent),
        MockComponent(AttributeListPanelComponent),
        MockComponent(AutoCompleteComponent),
        MockComponent(PlusMinusTextInputComponent),
        MockComponent(PrimaryButtonComponent)
      ],
      providers: [
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: ProjectConfig, useValue: { projectURI: 'https://dev-services.trimbleplatform.ninja/projects/project' }},
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: ProjectClientService, useFactory: () => projectClientServiceStub },
        { provide: ProjectArchitectService, useFactory: () => projectArchitectServiceStub },
        { provide: ProjectService, useFactory: () => projectServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    // For strange reason, it may hang, disconnect and then reconnect
    .compileComponents()
    .then(() => console.log("Compiled project-settings"));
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /*it('should not update project w/o name', () => {
    component.projectName.value = '';
    component.validateNameBlur();
    expect(component.projectName.errorCode).toBeTruthy();

    component.projectName.value = 'new name';
    component.validateNameBlur();
    expect(component.projectName.errorCode).toBe('');

    component.projectName.value =
      'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrst';
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.projectName.errorCode).toBe('fieldMustBeFewerChars');
    expect(component.projectName.hasError).toBeTruthy();

    component.projectName.value = 'Te';
    component.projectName.validateBlur();
    expect(component.projectName.errorCode).toBe('fieldMustBeMoreChars');
    expect(component.projectName.errorCode).toBeTruthy();

    component.projectName.value = 'Test?*';
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.projectName.errorCode).toBeTruthy();
    expect(component.projectName.errorCode).toBe('fieldMustBeSpecial3');

    component.projectName.value = 'Test.';
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.projectName.errorCode).toBeTruthy();
    expect(component.projectName.errorCode).toBe('fieldEndsWithDot');

    const Projects: ProjectDto[] = [];
    const Project = new ProjectDto();
    Project.id = '1';
    Project.name = 'new';
    Projects.push(Project);

    const Project1 = new ProjectDto();
    Project1.id = '1';
    Project1.name = 'new';
    Projects.push(Project1);

    component.projects = Projects;
    component.projectName.setValueDirect('new 1');
    // TODO: Fix it
    //expect(component.validateNameBlur()).toBeTruthy();
    expect(component.projectName.errorCode).toBe('');
  });

  it('should not update project with more than 150 char length', () => {
    const maxLength =
      'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrst';
    component.projectName.setInitialValue(maxLength);
    component.projectName.validateKey();
    expect(component.projectName.errorCode).toBeTruthy();
  });

  it('Should Validate Name key', () => {
    component.projectName.value = 'Name';
    expect(component.validateNameKey()).toBeTruthy();

    component.projectName.value =
      'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrst';
    expect(component.validateNameKey()).toBeFalsy();

    component.projectName.value = 'Test?';
    expect(component.validateNameKey()).toBeFalsy();

    component.projectName.value = 'Test.';
    expect(component.validateNameKey()).toBeFalsy();
  });*/

  it('Should Validate Client Name Blur', () => {
    component.clientNameLogic.value = 'Te';
    expect(component.clientNameLogic.validateBlur()).toBeFalsy();

    component.clientNameLogic.value =
    'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
    expect(component.clientNameLogic.validateBlur()).toBeFalsy();

    component.clientNameLogic.value = 'Te';
    component.validateClient(false);
    expect(component.clientNameLogic.validateBlur()).toBeFalsy();
  });

  it('Should Validate Architect Name Blur', () => {
    component.architectLogic.value = 'Te';
    expect(component.architectLogic.validateBlur()).toBeFalsy();

    component.architectLogic.value =
      'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
    expect(component.architectLogic.validateBlur()).toBeFalsy();

    component.architectLogic.value = 'Te';
    component.validateArchitect(false);
    expect(component.architectLogic.validateBlur()).toBeFalsy();
  });

  /*it('Should Validate Location key', () => {
    component.locationLogic.value = 'Location';
    expect(component.validateLocationKey()).toBeTruthy();

    component.locationLogic.value =
      'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
    expect(component.validateLocationKey()).toBeFalsy();
  });*/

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

  it('onSuggestionEntered', () => {
    component.architectLogic.value = 'Architect 1';
    //const addUpdateArchitectSpy = spyOn(component, 'addUpdateArchitect');

    component.onSuggestionEntered('architect');
    expect(component.architectLogic.errorCode).toBe('');
    //expect(addUpdateArchitectSpy).toHaveBeenCalled();

    component.architectLogic.value = '';
    component.onSuggestionEntered('architect');
    expect(component.architectLogic.hasValue).toBeFalsy();

    component.clientNameLogic.value = 'Client 1';
    //const addUpdateClientSpy = spyOn(component, 'addUpdateClient');

    component.onSuggestionEntered('clientName');
    expect(component.clientNameLogic.errorCode).toBe('');
    //expect(addUpdateClientSpy).toHaveBeenCalled();

    component.clientNameLogic.value = '';
    component.onSuggestionEntered('clientName');
    expect(component.clientNameLogic.value).toBeFalsy();

    component.clientAddressLogic.value = 'Address 1';
    component.selectedClientName = 'Client 1';
    //const updateClientAddressSpy = spyOn(component, 'updateClientAddress');

    component.onSuggestionEntered('clientAddress');
    expect(component.clientAddressLogic.errorCode).toBe('');
    //expect(updateClientAddressSpy).toHaveBeenCalled();

    component.clientAddressLogic.value = '';
    component.onSuggestionEntered('clientAddress');
    expect(component.clientAddressLogic.value).toBeFalsy();

    const u1 = new UnitDto();
    u1.code =  'sqft';
    const u2 = new UnitDto();
    u2.code =  'm2';
    component.unitSearchProvider.setItems([u1, u2]);

    component.unitLogic.value = 'sqft';
    component.onSuggestionEntered('units');
    expect(component.unitLogic.errorCode).toBe('');

    component.unitLogic.value = 'aaa';
    component.onSuggestionEntered('units');
    expect(component.unitLogic.hasError).toBeTruthy();
  });

  it('on unit selected', () => {
    component.oldValue = new ProjectDto();

    component.unitLogic.value = null;
    const selected = new SuggestionSelection();
    const v = new UnitDto();
    v.code =  'sqft';
    selected.suggestion = new UnitSearchType(v, v.code);

    //const spy = spyOn(component, 'saveSettings');
    component.onSuggestionSelected(selected);

    //expect(spy).toHaveBeenCalled();
    fixture.detectChanges();
    expect(component.unitLogic.value).toBe('sqft');

    component.unitLogic.value = 'sqftt';
    component.onSuggestionEntered('units');
    fixture.detectChanges();
    expect(component.unitLogic.hasError).toBeTruthy();

    component.onSuggestionEntered('');
  });

  it('on architect selected', () => {
    component.oldValue = new ProjectDto();

    component.architectLogic.value = null;
    const selected = new SuggestionSelection();
    const arch = new ProjectArchitectDto();
    arch.id = '1';
    arch.name = 'Architect 1';

    selected.suggestion = new NameSearchType(arch);

    //const spy = spyOn(component, 'saveSettings');
    component.onArchitectSelected(selected);

    //expect(spy).toHaveBeenCalled();
    fixture.detectChanges();
    expect(component.architectLogic.value).toBe('Architect 1');
  });

  it('on client name selected', () => {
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

  it('on address selected', () => {
    component.oldValue = new ProjectDto();

    const selection = new SuggestionSelection();
    const name = 'addr1';
    selection.suggestion = new NameSearchType(name);
    selection.sender = component.autoCompleteIds.clientAddress;
    component.onClientAddress(selection);

    component.client = new ProjectClientDto();
    component.client.id = '1';
    //const saveSettingsSpy = spyOn(component, 'saveSettings');
    component.onClientAddress(selection);
    expect(component.clientAddressLogic.value).toBe('addr1');

    //expect(saveSettingsSpy).toHaveBeenCalled();
  });

  it('ngOninit', () => {
    // const units = new UnitOfMeasureAndMetadata();
    // const unit = new UnitDto();
    // unit.code =  'sqft';
    // const allUnitOfMeasureAndMetadata = [new UnitDto(), unit];
    // units.uom = allUnitOfMeasureAndMetadata;
    // const unitsFacadeStub = TestBed.inject(UnitsFacade);
    // spyOnProperty(unitsFacadeStub, 'allUnitOfMeasureAndMetadata$').and.returnValue(of(units));
    component.ngOnInit();
    //component.onSuggestionEntered('units');
     expect(component.unitLogic.errorCode).toBe('');
  });

  it('should check save settings', () => {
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
    const spy = spyOn(projectsFacadeStub, 'updateProject');
    component.oldValue = data;

    component.projectName.setValueDirect('Test project 2');
    component.locationLogic.setValueDirect('Test location 2');
    component.architectLogic.setValueDirect('architect');
    component.selectedArchitectId = '1';
    component.startDate = new Date();
    component.isDateDropSelected = true;
    component.durationLogic.setValueDirect('22');
    component.clientNameLogic.setValueDirect('client');
    component.selectedClientName = '2';
    component.sizeLogic.setValueDirect('11');
    component.unitLogic.setValueDirect('acre');
    component.saveSettings();

    const patch = new JsonPatch();
    patch.replace('name', component.projectName.value);
    patch.replace('location', component.locationLogic.value);
    patch.replace('projectArchitectId', component.selectedArchitectId);
    patch.replace('startDate', component.startDate);
    patch.replace('duration', component.durationLogic.value);
    patch.replace('projectClientId', component.selectedClientName);
    patch.replace('size', component.sizeLogic.value);
    patch.replace('unit', component.unitLogic.value);

    expect(spy).toHaveBeenCalled();
  });

  it('should check save settings - else part', () => {
    const data = new ProjectDto();
    component.oldValue = data;
    //const spy = spyOn(component, 'saveSettings');
    component.saveSettings();

    //expect(spy).toHaveBeenCalled();
    expect(component).toBeDefined();
  });

  it('tooltipClientCombo', () => {
    expect(component.tooltipClientCombo('noItems')).toBe('noItems');

    component.clientSearchProvider.addItem(new ProjectClientDto());
    expect(component.tooltipClientCombo('noItems')).toBe('');

    component.clientSearchProvider.addItem(new ProjectClientDto());
    component.clientNameLogic.value = 'client';
    expect(component.tooltipClientCombo('noItems')).toBe('client');
  });

  it('tooltipArchitectCombo', () => {
    expect(component.tooltipArchitectCombo('noItems')).toBe('noItems');

    component.architectSearchProvider.addItem(new ProjectArchitectDto());
    expect(component.tooltipArchitectCombo('noItems')).toBe('');

    component.architectSearchProvider.addItem(new ProjectArchitectDto());
    component.architectLogic.value = 'architect';
    expect(component.tooltipArchitectCombo('noItems')).toBe('architect');
  });

  it('on addUpdateArchitect', () => {
    const architect = new ProjectArchitectDto();
    architect.id = '1';
    const projectArchitectServiceStub = TestBed.inject(ProjectArchitectService);
    const architectspy = spyOn(projectArchitectServiceStub, 'add');
    architectspy.and.returnValue(of(architect) as any);
    const architectUpdate = spyOn(projectArchitectServiceStub, 'update');
    architectUpdate.and.returnValue(of(architect) as any);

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

  it('on addUpdateClient', () => {
    //const addUpdateClientSpy = spyOn(component, 'addUpdateClient');
    const client = new ProjectClientDto();
    client.id = '1';
    const projectClientServiceStub = TestBed.inject(ProjectClientService);
    const clientadd = spyOn(projectClientServiceStub, 'add');
    clientadd.and.returnValue(of(client) as any);
    const clientUpdate = spyOn(projectClientServiceStub, 'update');
    clientUpdate.and.returnValue(of(client) as any);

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

  it('on updateClientAddress', () => {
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
    const clientUpdate = spyOn(projectClientServiceStub, 'update');
    clientUpdate.and.returnValue(of(client) as any);

    component.clientAddressLogic.value = 'address';
    // clientUpdate.and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    //expect(spy).toHaveBeenCalled();
    expect(component).toBeDefined();
  });

  it('isDroppedDown', ()=> {
    component.isDroppedDownChanging = true;
    component.isDroppedDown();
    expect(component.isDroppedDownChanging).toBeFalsy();
  });

  it('lostFocus', ()=> {
    component.isDroppedDownChanging = true;
    component.lostFocus();
    expect(component.isDroppedDownChanging).toBeFalsy();
  });

  it('should focus on project name field', () => {
    //const spy = spyOn(component, 'onFocusProjectNameInput');
    component.onTabPencilIcon({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.onTabPencilIcon({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    //expect(spy).toHaveBeenCalled();

    const eve = { key: KeyboardEventKey.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy1 = spyOn(eve, 'preventDefault');
    component.onTabPencilIcon({ key: KeyboardEventKey.Tab } as KeyboardEvent);
    expect(spy1).not.toHaveBeenCalled();

    const event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy2 = spyOn(event, 'preventDefault');
    component.onKeyPressPencilIcon(event);
    expect(spy2).toHaveBeenCalled();
  })

  it('should validate project duration on minus click', () => {
    component.durationLogic.errorCode = "fieldMustBeNumericInRange";
    component.saveSettings();
    expect(component.durationLogic.errorCode).toBe('');
    expect(component.durationLogic.validatorKey()).toBeFalsy();
  });
});
