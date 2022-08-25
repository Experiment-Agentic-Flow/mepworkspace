import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LicenseFacade, HcuiLicenseConfig, HcuiLicenseConfigService } from '@hcworkspace/hcui/hcui-license/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { LicenseExpiredComponent } from './license-expired.component';

describe('LicenseExpiredComponent', () => {
  const configStub: HcuiLicenseConfig = <any>{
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
          { provide: HcuiLicenseConfigService, useFactory: () => configStub },
          { provide: LicenseFacade, useFactory: () => licenseFacade },
        ],
      }).compileComponents();
    })
  );

  describe('TranslationStrings', () => {
    it('The header text should be "We would hate to see you go!"', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);

      const translocoService = TestBed.inject(TranslocoService);
      const translatedProperty = 'We would hate to see you go!';
      spyOn(translocoService, 'translate').and.returnValue(translatedProperty);

      fixture.detectChanges();
      const selectedElement = fixture.debugElement.query(By.css('h1')).nativeElement;
      const translationForSelectedElement = selectedElement.innerHTML;
      fixture.detectChanges();

      expect(translationForSelectedElement).toEqual(translatedProperty);
    });

    it('The license expired message should be "Your free trial has expired..."', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);

      const translocoService = TestBed.inject(TranslocoService);
      const translatedProperty =
        "Your free trial has expired, but don't let your time with Estimation MEP come to an end! Click the button below to get an annual subscription.";
      spyOn(translocoService, 'translate').and.returnValue(translatedProperty);

      fixture.detectChanges();
      const selectedElement = fixture.debugElement.query(By.css('.license-expired-message')).nativeElement;
      const translationForSelectedElement = selectedElement.innerHTML;
      fixture.detectChanges();

      expect(translationForSelectedElement).toEqual(translatedProperty);
    });

    it('The submit button text should be "Subscribe to Estimation MEP"', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.trialExpired$ = of(true);

      const fixture = TestBed.createComponent(LicenseExpiredComponent);

      const translocoService = TestBed.inject(TranslocoService);
      const translatedProperty = 'Subscribe to Estimation MEP';
      spyOn(translocoService, 'translate').and.returnValue(translatedProperty);

      fixture.detectChanges();
      const selectedElement = fixture.debugElement.query(By.css('.submitButton')).nativeElement;
      const translationForSelectedElement = selectedElement.innerHTML;
      fixture.detectChanges();

      expect(translationForSelectedElement).toEqual(translatedProperty);
    });
  });
  it('should open license subscription page in blank window', () => {
    const mepLicenseConfigService: HcuiLicenseConfig = TestBed.inject(HcuiLicenseConfigService);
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
