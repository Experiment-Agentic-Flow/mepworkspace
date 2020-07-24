import { CommonModule } from '@angular/common';
import { Directive, Input} from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  ApplicationSettingsFacade,
  AppSettingsStateService
} from '@hcworkspace/application-settings';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { CompanySettingsComponent } from './company-settings.component';

describe('CompanySettingsComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let component: CompanySettingsComponent;
  let fixture: ComponentFixture<CompanySettingsComponent>;
  let appSettingsStateServiceStub: AppSettingsStateService;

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

  const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
    companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
    addCompanySettings: () => {}
  };

  appSettingsStateServiceStub = <any>{
    selectedCustomer$: of(<any>{ accountId: 'testId123' }),
    showSwissRegion$: of(true),
    isIndustryRequired$: of(true)
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule, FormsModule, CommonModule, NgSelectModule],
      declarations: [CompanySettingsComponent, BusyStubDirective],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AppSettingsStateService, useValue: appSettingsStateServiceStub },
        { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
        { provide: Router, useValue: routerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompanySettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate region options on init', () => {
    expect(component.regions).toBeDefined;

    expect(component.regions.length).toEqual(4);
    expect(component.regions.findIndex(option => option.region === 'US')).not.toEqual(-1);
    expect(component.regions.findIndex(option => option.region === 'UK')).not.toEqual(-1);
    expect(component.regions.findIndex(option => option.region === 'CA')).not.toEqual(-1);
    expect(component.regions.findIndex(option => option.region === 'CH')).not.toEqual(-1);
  });

  it('should populate industry options on init', () => {
    expect(component.industries).toBeDefined;

    expect(component.industries.length).toEqual(2);
    expect(component.industries.findIndex(option => option.industry === 'Mechanical')).not.toEqual(-1);
    expect(component.industries.findIndex(option => option.industry === 'Electrical')).not.toEqual(-1);
  });

  it('should set companySettingsModel default values on init', () => {
    expect(component.companySettingsModel.region).toEqual('US');
    expect(component.companySettingsModel.industry).toEqual('Mechanical');
  });

  it('onCancel() should navigate to /estimates', () => {
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.onCancel();

    expect(routerSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });
});
