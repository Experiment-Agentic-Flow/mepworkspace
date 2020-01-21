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
    get companySettings$() {
      return of(<any>{ region: null });
    },
    addCompanySettings() {}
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
    expect(component.companySettingsModel.regionSettings).toBeNull();
    expect(component.companySettingsModel.region).toBeNull();
    expect(component.companySettingsModel.tenant).toEqual('testId123');
  });

  it('should set translated regionsRecord options', () => {
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.regionsRecord).toBeDefined;
    expect(translationSpy).toHaveBeenCalledTimes(5);
  });

  it('should populate selectBox options on init', () => {
    expect(component.regions).toBeDefined;
    expect(component.regions.length).toEqual(3);
    expect(component.buttonText).toBeDefined;
    expect(component.selectBoxPlaceholder).toBeDefined;
  });

  it('should set isRegionSaved true and change selectBoxPlaceholder for defined region on init', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'companySettings$').and.returnValue(of(<any>{ region: 'UK' }));

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isRegionSaved).toBeTruthy;
    expect(component.selectBoxPlaceholder).toBeDefined;
  });

  it('onRegionSelectionFormSubmit should call facade.addCompanySettings() ', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    const facadeSpy = spyOn(customerFacade, 'addCompanySettings');

    component.companySettingsModel.region = 'UK';
    component.onRegionSelectionFormSubmit({ preventDefault() {} });

    expect(facadeSpy).toHaveBeenCalledWith(component.companySettingsModel);
  });

  it('goToEstimates should navigate to /estimates', () => {
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.goToEstimates();

    expect(routerSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });
});
