import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ToggleButtonComponent } from 'libs/shared/user-interface/toggle-button/src/lib/components/toggle-button/toggle-button.component';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAutoFittingsToggleComponent } from './auto-fittings-toggle.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('TakeoffAutoFittingsToggleComponent', () => {
  beforeEach(waitForAsync(() => {
    const toggleFacade = MockService(AutomaticFittingsToggleFacade);

    const coreTakeoffFacadeStub = {
      get measureReadOnly$() {
        return of();
      },
    };
    
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [TakeoffAutoFittingsToggleComponent, MockComponent(ToggleButtonComponent)],
      providers: [
        { provide: AutomaticFittingsToggleFacade, useFactory: () => toggleFacade },
        {
          provide: CoreTakeoffFacade,
          useFactory: () => coreTakeoffFacadeStub,
        },
      ],
    }).compileComponents();
  }));

  const setupFixture = () => {
    const fixture = TestBed.createComponent(TakeoffAutoFittingsToggleComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should notify that the toggle component has been initialized', () => {
    const toggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
    spyOn(toggleFacade, 'generateFittingsToggleInit');
    setupFixture();

    expect(toggleFacade.generateFittingsToggleInit).toHaveBeenCalled();
  });

  it('should display the current toggle value', () => {
    const toggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
    toggleFacade.isFittingGenerationEnabled$ = of(true);
    const fixture = setupFixture();

    const toggle = fixture.debugElement.query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    expect(toggle.value).toEqual(true);
  });

  it('should display a translated heading', () => {
    const toggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
    toggleFacade.isFittingGenerationEnabled$ = of(true);
    const fixture = setupFixture();

    const toggle = fixture.debugElement.query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    expect(toggle.labelValue).toEqual('en.takeoffAutomaticFittings.autoFittingsToggle.automaticFittingsLabel');
  });

  it('should notify that the toggle value was changed', () => {
    const toggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
    toggleFacade.isFittingGenerationEnabled$ = of(true);
    spyOn(toggleFacade, 'generateFittingsToggled');
    const fixture = setupFixture();

    const toggle = fixture.debugElement.query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    toggle.valueChanged.emit();

    expect(toggleFacade.generateFittingsToggled).toHaveBeenCalled();
  });

  it('should display the automatic fittings toggle disabled', () => {
    const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
    spyOnProperty(coreTakeoffFacade, 'measureReadOnly$').and.returnValue(of(true));
    const fixture = setupFixture();

    const toggle = fixture.debugElement
      .query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    expect(toggle.isDisabled).toEqual(true);
  });

  it('should display the automatic fittings toggle not disabled', () => {
    const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
    spyOnProperty(coreTakeoffFacade, 'measureReadOnly$').and.returnValue(of(false));
    const fixture = setupFixture();

    const toggle = fixture.debugElement
      .query(By.css(`[data-test-toggle='generateAutomatingFittings']`))
      .injector.get(ToggleButtonComponent);

    expect(toggle.isDisabled).toEqual(false);
  });
});
