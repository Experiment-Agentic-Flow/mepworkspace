import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { MepLicenseConfig } from '../config/MepLicenseConfig';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { MepLicenseConfigService } from '../config/MepLicenseConfigService';
import { LicenseExpiredComponent } from './license-expired.component';

describe('LicenseExpiredComponent', () => {
  const configStub: MepLicenseConfig = <any>{
    trialproductSKUs: [],
    trimbleEcom: ''
  };

  const appApi: MepLicenseApi = <any>{
    trialExpired$ : EMPTY
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [LicenseExpiredComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: MepLicenseConfigService, useFactory: () => configStub },
        { provide: MepLicenseApi, useFactory: () => appApi }
      ]
    }).compileComponents();
  }));

  describe('TrailTranslationStrings', () => {
    it('shoud set the trust expiration strings when account is truest trial', () => {
      const mepLicenseConfigService: MepLicenseConfig = TestBed.inject(MepLicenseConfigService);
      mepLicenseConfigService.trialproductSKUs = [<any>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' }];

      const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
      mepLicenseApi.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.messageLocKey).toEqual('trialExpiredTruEstMessage');
      expect(component.subscribeButtonLocKey).toEqual('subscribeTruEstMessage');
    });

    it('shoud set the metrics expiration strings when account is metrics trial', () => {
      const mepLicenseConfigService: MepLicenseConfig = TestBed.inject(MepLicenseConfigService);
      mepLicenseConfigService.trialproductSKUs = [<any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }];

      const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
      mepLicenseApi.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.messageLocKey).toEqual('trialExpiredMetricsMessage');
      expect(component.subscribeButtonLocKey).toEqual('subscribeMetricsMessage');
    });
  });

  it('should open license subscription page in blank window', () => {
    const mepLicenseConfigService: MepLicenseConfig = TestBed.inject(MepLicenseConfigService);
    mepLicenseConfigService.trialproductSKUs = [<any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }];
    mepLicenseConfigService.trimbleEcom = 'trimbleEcom';

    const mepLicenseApi: MepLicenseApi = TestBed.inject(MepLicenseApi);
    mepLicenseApi.trialExpired$ = of(true);

    const fixture = TestBed.createComponent(LicenseExpiredComponent);
    fixture.detectChanges();

    spyOn(window, 'open');

    const btnSubmit = fixture.debugElement.query(By.css('.submitButton')).nativeElement;
    btnSubmit.click();
    fixture.detectChanges();

    expect(window.open).toHaveBeenCalledWith('trimbleEcom', '_blank');
  })
});