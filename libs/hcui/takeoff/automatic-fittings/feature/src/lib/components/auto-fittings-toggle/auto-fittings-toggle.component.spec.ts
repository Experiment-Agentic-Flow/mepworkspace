import { signal, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffAutoFittingsToggleComponent } from './auto-fittings-toggle.component';

describe('TakeoffAutoFittingsToggleComponent', () => {
  let automaticFittingsToggleFacade: AutomaticFittingsToggleFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    automaticFittingsToggleFacade = MockService(AutomaticFittingsToggleFacade, {
      get isFittingGenerationEnabled$() {
        return of(false);
      },
      isFittingGenerationSupported: signal(false),
    });

    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      get isMeasureLinked$() {
        return of(false);
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [TakeoffAutoFittingsToggleComponent, MockComponent(ToggleButtonComponent)],
      providers: [
        { provide: AutomaticFittingsToggleFacade, useValue: automaticFittingsToggleFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  const setupFixture = () => {
    const fixture = TestBed.createComponent(TakeoffAutoFittingsToggleComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('should display the current toggle value', () => {
    jest.spyOn(automaticFittingsToggleFacade, 'isFittingGenerationEnabled$', 'get').mockReturnValue(of(true));
    const fixture = setupFixture();

    const toggle = fixture.debugElement
      .query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    expect(toggle.value).toEqual(true);
  });

  it('should display a translated heading', () => {
    jest.spyOn(automaticFittingsToggleFacade, 'isFittingGenerationEnabled$', 'get').mockReturnValue(of(true));

    const fixture = setupFixture();

    const toggle = fixture.debugElement
      .query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    expect(toggle.labelValue).toEqual('takeoffAutomaticFittings.autoFittingsToggle.automaticFittingsLabel');
  });

  it('should notify that the toggle value was changed', () => {
    jest.spyOn(automaticFittingsToggleFacade, 'isFittingGenerationEnabled$', 'get').mockReturnValue(of(true));
    jest.spyOn(automaticFittingsToggleFacade, 'generateFittingsToggled');
    const fixture = setupFixture();

    const toggle = fixture.debugElement
      .query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    toggle.toggleClick.emit();

    expect(automaticFittingsToggleFacade.generateFittingsToggled).toHaveBeenCalled();
  });

  describe('isToggleDisabled', () => {
    it('should return true if fitting generation is not supported', () => {
      jest.spyOn(automaticFittingsToggleFacade, 'isFittingGenerationSupported').mockImplementation(signal(false));
      jest.spyOn(coreTakeoffFacade, 'isMeasureLinked$', 'get').mockReturnValue(of(false));

      expect(setupFixture().componentInstance.isToggleDisabled()).toEqual(true);
    });

    it('should return true if measure is linked', () => {
      jest.spyOn(automaticFittingsToggleFacade, 'isFittingGenerationSupported').mockImplementation(signal(true));
      jest.spyOn(coreTakeoffFacade, 'isMeasureLinked$', 'get').mockReturnValue(of(true));

      expect(setupFixture().componentInstance.isToggleDisabled()).toEqual(true);
    });

    it('should return false if fitting generation is supported and measure is not linked', () => {
      jest.spyOn(automaticFittingsToggleFacade, 'isFittingGenerationSupported').mockImplementation(signal(true));
      jest.spyOn(coreTakeoffFacade, 'isMeasureLinked$', 'get').mockReturnValue(of(false));

      expect(setupFixture().componentInstance.isToggleDisabled()).toEqual(false);
    });
  });
});
