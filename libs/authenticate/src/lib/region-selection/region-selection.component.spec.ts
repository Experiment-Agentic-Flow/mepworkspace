import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RegionSelectionComponent } from './region-selection.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('RegionSelectionComponent', () => {
  let component: RegionSelectionComponent;
  let fixture: ComponentFixture<RegionSelectionComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };
  const routerStub: Router = <any>{
    navigate: () => {}
  };

  const logsFacadeStub: LogsFacade = <any>{
    saveLog() {}
  };

  const customerFacadeStub: CustomerFacade = <any>{
    get selectedCustomer$() {
      return of(<any>{ accountId: 'testId123' });
    },
    get region$() {
      return of(null);
    },
    addCustomerSettings() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [RegionSelectionComponent],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useValue: routerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set companySettingsModel default values on init', () => {
    expect(component.companySettingsModel).toBeDefined;
    expect(component.companySettingsModel.luckinsIdentifier).toEqual(
      '94940055004600E4989D000059DF01070007B70037AAD559'
    );
    expect(component.companySettingsModel.region).toBeNull();
    expect(component.companySettingsModel.tenant).toEqual('testId123');
  });

  it('should set buttonOptions on init', () => {
    expect(component.buttonOptions).toBeDefined;
    expect(component.buttonOptions.text).toBeDefined;
    expect(component.buttonOptions.type).toEqual('default');
    expect(component.buttonOptions.useSubmitBehavior).toBeTruthy;
    expect(component.buttonOptions.width).toEqual('150px');
  });

  it('should set regionsRecord options', () => {
    expect(component.regionsRecord).toBeDefined;
    expect(component.regionsRecord['UK']).toEqual('United Kingdom');
    expect(component.regionsRecord['US']).toEqual('United States');
    expect(component.regionsRecord['CA']).toEqual('Canada');
  });

  it('should set regions available for the dropdown', () => {
    expect(component.regions).toBeDefined;
    expect(component.regions.length).toEqual(3);
  });

  it('should set selectBoxOptions on init', () => {
    expect(component.selectBoxOptions).toBeDefined;
    expect(component.selectBoxOptions.items).toBeDefined;
    expect(component.selectBoxOptions.items.length).toEqual(component.regions.length);
    expect(component.selectBoxOptions.displayExpr).toEqual('value');
    expect(component.selectBoxOptions.valueExpr).toEqual('key');
    expect(component.selectBoxOptions.placeholder).toBeDefined;
    expect(component.selectBoxOptions.readOnly).toBeFalsy;
  });

  it('should make readOnly selectBox and change placeholder text for defined region on init', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'region$').and.returnValue(of('UK'));

    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectBoxOptions.readOnly).toBeTruthy;
    expect(translationSpy).toHaveBeenCalledTimes(3);
  });

  it('onRegionSelectionFormSubmit should save the settings and redirect to Estimates ', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    const logsFacade = TestBed.get(LogsFacade);
    const router = TestBed.get(Router);

    spyOnProperty(customerFacade, 'region$').and.returnValue(of('UK'));
    const addCustomerSpy = spyOn(customerFacade, 'addCustomerSettings');
    const saveLogSpy = spyOn(logsFacade, 'saveLog');
    const routerSpy = spyOn(router, 'navigate');

    component.onRegionSelectionFormSubmit({ preventDefault() {} });

    expect(addCustomerSpy).toHaveBeenCalledTimes(1);
    expect(saveLogSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledTimes(1);
  });

  it('goToEstimates should navigate to estimates', () => {
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.goToEstimates();

    expect(routerSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });
});
