import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemselectorComponent } from './systemselector.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MockComponent } from 'ng-mocks';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { StateService } from '@hcworkspace/hcui/legacy/content-data';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Discriminator } from '@hcworkspace/data-models/estimate-models';
import { ContextSetting, PicklistService } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { MepFeatureConfigService } from '@hcworkspace/shared/feature-flags/data-access';
import { Guid } from 'guid-typescript';

describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;
  let contentDataStateServiceStub: StateService;
  let picklistServiceStub: PicklistService;

  beforeEach(
    waitForAsync(() => {
      const logsFacade: LogsFacade = <any>{
        get allLogs$() {
          return;
        },
        loadUserLogs() {},
        saveLog(op, msg) {},
      };

      contentDataStateServiceStub = <any>{
        isUkLicense$: of(),
        isCHLicense$: of(),
      };

      picklistServiceStub = <any>{
        getEstimateSystemSetup() {
          return <any>of([{ measurementSystem: 'mes1' }, { measurementSystem: 'mes2' }]);
        },
      };

      const translocoServiceStub: TranslocoService = <any>{
        translateObject() {
          return <any>{ saveSystem: 'Save system' };
        },
      };

      TestBed.configureTestingModule({
        imports: [
          HttpClientTestingModule,
          FormsModule,
          ReactiveFormsModule,
          RouterTestingModule,
          DevextremeTestDoublesModule,
          TranslocoTestingModule,
        ],
        declarations: [SystemselectorComponent, MockComponent(NgSelectComponent)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
          { provide: LogsFacade, useFactory: () => logsFacade },
          { provide: StateService, useValue: contentDataStateServiceStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: PicklistService, useValue: picklistServiceStub },
          { provide: MepFeatureConfigService, useValue: {} },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemselectorComponent);
    component = fixture.componentInstance;
    component.systems = [
      {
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
        discriminator: null,
      },
    ];
    fixture.detectChanges();
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should emit on change', () => {
    let called = false;
    component.systemSelected.subscribe((x) => {
      called = true;
    });
    component.onChange('cookies');
    expect(called).toBe(true);
  });

  describe('ngOnInit', () => {
    it('should set the defaultMeasurementSystem to the first measurment system on the getEstimateSystemSetup List', () => {
      component.ngOnInit();
      expect(component.defaultMeasurementSystem).toEqual('mes1');
    });

    it('should set systems to the result of getEstimateSystemSetup', () => {
      const emissions = [];
      component.systems$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();

      expect(emissions).toEqual([[{ measurementSystem: 'mes1' }, { measurementSystem: 'mes2' }]]);
    });

    it('should set systems to the result of getEstimateSystemSetup', () => {
      const emissions = [];
      component.systems$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();

      expect(emissions).toEqual([[{ measurementSystem: 'mes1' }, { measurementSystem: 'mes2' }]]);
    });
  });

  it('should set system name on search', () => {
    const changeArgs = { term: 'cookies', items: {} };
    component.onSearch(changeArgs);
    fixture.detectChanges();
    expect(component.newSystemName).toEqual('cookies');
  });

  describe('onAddNewItem', () => {
    it('emit systemSelected', () => {
      let called = false;
      component.newSystem = { name: 'cookies' };
      component.form = <any>{ instance: { resetValues() {} } };

      component.systemSelected.subscribe((x) => {
        called = true;
        expect(called).toBe(true);
      });
      component.onAddNewItem('System Name');
    });

    it('should set the discriminator to US based on the feature flag for a new system created', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isUkLicense$ = of(false);
      stateService.isCHLicense$ = of(false);
      component.newSystem = { name: 'system discriminator' };

      component.form = <any>{ instance: { resetValues() {} } };

      const spyEmit = spyOn(component.systemSelected, 'emit');

      component.onAddNewItem('System Name');

      expect(spyEmit).toHaveBeenCalledWith(jasmine.objectContaining({ discriminator: Discriminator.US }));
    });

    it('should set the discriminator to UK based on the feature flag for a new system created', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isUkLicense$ = of(true);
      stateService.isCHLicense$ = of(false);
      component.newSystem = { name: 'system discriminator' };

      component.form = <any>{ instance: { resetValues() {} } };

      const spyEmit = spyOn(component.systemSelected, 'emit');

      component.onAddNewItem('System Name');

      expect(spyEmit).toHaveBeenCalledWith(jasmine.objectContaining({ discriminator: Discriminator.UK }));
    });

    it('should set the discriminator to CH based on the feature flag for a new system created', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isUkLicense$ = of(false);
      stateService.isCHLicense$ = of(true);
      component.newSystem = { name: 'system discriminator' };

      component.form = <any>{ instance: { resetValues() {} } };

      const spyEmit = spyOn(component.systemSelected, 'emit');

      component.onAddNewItem('System Name');

      expect(spyEmit).toHaveBeenCalledWith(jasmine.objectContaining({ discriminator: Discriminator.CH }));
    });

    it('should create new system with empty name', () => {
      component.systemSelected.emit = jasmine.createSpy('emit');
      Guid.create = jasmine.createSpy('create').and.returnValue('1');

      expect(component.onAddNewItem(null)).toEqual({ id: '1', name: null, tag: true });
      expect(component.systemSelected.emit).not.toHaveBeenCalled();
    });
  });
});
