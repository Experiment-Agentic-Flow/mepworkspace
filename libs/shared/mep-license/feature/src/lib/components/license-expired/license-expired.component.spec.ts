import { waitForAsync, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LicenseFacade, MepLicenseConfig, MepLicenseConfigService } from '@hcworkspace/shared/mep-license/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { LicenseExpiredComponent } from './license-expired.component';

describe('LicenseExpiredComponent', () => {
  const configStub: MepLicenseConfig = <any>{
    trialproductSKUs: [],
    trimbleEcom: '',
  };

  const licenseFacade = <any>{
    trialExpired$: EMPTY,
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [LicenseExpiredComponent],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: MepLicenseConfigService, useFactory: () => configStub },
          { provide: LicenseFacade, useFactory: () => licenseFacade },
        ],
      }).compileComponents();
    })
  );

  describe('TrailTranslationStrings', () => {
    it('shoud set the trust expiration strings when account is truest trial', () => {
      const mepLicenseConfigService: MepLicenseConfig = TestBed.inject(MepLicenseConfigService);
      mepLicenseConfigService.trialproductSKUs = [<any>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' }];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.messageLocKey).toEqual('trialExpiredTruEstMessage');
      expect(component.subscribeButtonLocKey).toEqual('subscribeTruEstMessage');
    });

    it('shoud set the estimation expiration strings when account is estimation trial', () => {
      const mepLicenseConfigService: MepLicenseConfig = TestBed.inject(MepLicenseConfigService);
      mepLicenseConfigService.trialproductSKUs = [<any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.messageLocKey).toEqual('trialExpiredEstimationMessage');
      expect(component.subscribeButtonLocKey).toEqual('subscribeEstimationMessage');
    });
  });

  it('should open license subscription page in blank window', () => {
    const mepLicenseConfigService: MepLicenseConfig = TestBed.inject(MepLicenseConfigService);
    mepLicenseConfigService.trialproductSKUs = [<any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }];
    mepLicenseConfigService.trimbleEcom = 'trimbleEcom';

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.trialExpired$ = of(true);

    const fixture = TestBed.createComponent(LicenseExpiredComponent);
    fixture.detectChanges();

    spyOn(window, 'open');

    const btnSubmit = fixture.debugElement.query(By.css('.submitButton')).nativeElement;
    btnSubmit.click();
    fixture.detectChanges();

    expect(window.open).toHaveBeenCalledWith('trimbleEcom', '_self');
  });
});