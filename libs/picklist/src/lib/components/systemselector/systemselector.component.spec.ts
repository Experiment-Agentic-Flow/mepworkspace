import { ContextSetting, PersistConfigService } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemselectorComponent } from './systemselector.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MockComponent } from 'ng-mocks';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '@hcworkspace/content-data';
import { Discriminator } from '@hcworkspace/adminpicklist';
describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;
  let contentDataStateServiceStub: StateService;

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    contentDataStateServiceStub = <any>{
      isUkLicense$: of()
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule, ReactiveFormsModule, RouterTestingModule, DevextremeTestDoublesModule],
      declarations: [
        SystemselectorComponent,
        MockComponent(NgSelectComponent)
      ],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {} },
        { provide: StateService, useValue: contentDataStateServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemselectorComponent);
    component = fixture.componentInstance;
    component.systems = [{
      id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: null,
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: null
    }]
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on change', () => {
    let called = false;
    component.systemSelected.subscribe( x => {
      called = true;
    });
    component.onChange('cookies');
    expect(called).toBe(true);
  });

  it('should set system name on search', () => {
    const changeArgs = {"term": "cookies", "items": {} }
    component.onSearch(changeArgs);
    fixture.detectChanges();
    expect(component.newSystemName).toEqual('cookies');
  });

  it('should hide the popup on cancel', () => {
    component.form = <any>{ instance: { resetValues() {} } };
    component.onCancel();
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();
  });

  it('if the form submit it must emit', () => {
    let called = false;
    component.newSystem = {name: 'cookies'};
    component.form = <any>{ instance: { resetValues() {} } };

    component.systemSelected.subscribe(x => {
      called = true;
      expect(called).toBe(true);
    });
    component.onFormSubmit();

  });

  it('onFormSubmit should set the discriminator to US based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);
    component.newSystem = {name: 'system discriminator'};

    component.form = <any>{ instance: { resetValues() {} } };

    const spyEmit = spyOn(component.systemSelected, 'emit')

    component.onFormSubmit();

    expect(spyEmit).toHaveBeenCalledWith({
      id: '',
      context: ContextSetting.Estimate,
      estimateId: '',
      name: 'system discriminator',
      color: "#ff0000",
      measurementSystem: undefined,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false,
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: Discriminator.US
    });
  })

  it('onFormSubmit should set the discriminator to UK based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    component.newSystem = {name: 'system discriminator'};

    component.form = <any>{ instance: { resetValues() {} } };

    const spyEmit = spyOn(component.systemSelected, 'emit')

    component.onFormSubmit();

    expect(spyEmit).toHaveBeenCalledWith({
      id: '',
      context: ContextSetting.Estimate,
      estimateId: '',
      name: 'system discriminator',
      color: "#ff0000",
      measurementSystem: undefined,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false,
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: Discriminator.UK
    });
  })

  it('onCreateNewSystem should set the discriminator to US based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);
    component.newSystemName = 'system discriminator';

    component.form = <any>{ instance: { resetValues() {} } };

    const spyEmit = spyOn(component.systemSelected, 'emit')

    component.onCreateNewSystem(null);

    expect(spyEmit).toHaveBeenCalledWith({
      id: '',
      context: ContextSetting.Estimate,
      estimateId: '',
      name: 'system discriminator',
      color: "#ff0000",
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false,
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: Discriminator.US
    });
  })

  it('onCreateNewSystem should set the discriminator to UK based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    component.newSystemName = 'system discriminator';

    component.form = <any>{ instance: { resetValues() {} } };

    const spyEmit = spyOn(component.systemSelected, 'emit')

    component.onCreateNewSystem(null);

    expect(spyEmit).toHaveBeenCalledWith({
      id: '',
      context: ContextSetting.Estimate,
      estimateId: '',
      name: 'system discriminator',
      color: "#ff0000",
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false,
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: Discriminator.UK
    });
  })
});
