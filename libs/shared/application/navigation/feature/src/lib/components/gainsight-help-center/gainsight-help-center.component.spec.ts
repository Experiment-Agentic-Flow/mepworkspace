import { TestBed } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@ngneat/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { GainsightHelpCenterComponent } from './gainsight-help-center.component';

describe('GainsightHelpCenterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GainsightHelpCenterComponent, MockDirective(TranslocoDirective)],
      providers: [
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              isGainsightBotPopoverVisible$: EMPTY,
              isUserSettingsPopoverVisible$: EMPTY,
              setUserSettingsPopover() {},
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              aptrinsicBot() {},
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should close the aptrinsic bot if the popup should not be visible', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = of(false);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const aptrinsicBotSpy = jest.spyOn(aptrinsicService, 'aptrinsicBot').mockImplementation(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    fixture.detectChanges();

    expect(aptrinsicBotSpy).toHaveBeenCalledWith('close');
  });

  it('should not close the aptrinsic bot if the popup should be visible', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = of(true);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const aptrinsicBotSpy = jest.spyOn(aptrinsicService, 'aptrinsicBot').mockImplementation(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    fixture.detectChanges();

    expect(aptrinsicBotSpy).not.toHaveBeenCalledWith('close');
  });

  it('should close the gainsight bot if it is started and shown', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setGainsightPopoverSpy = jest.spyOn(navigationFacade, 'setGainsightPopover').mockImplementation(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    component.isGainsightBotPopoverVisible = true;

    fixture.detectChanges();

    component.toggleGainsightBot();

    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(false);
  });

  it('should display the gainsight bot if it is not started and shown', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = of(false);

    const setUserSettingsPopoverSpy = jest
      .spyOn(navigationFacade, 'setUserSettingsPopover')
      .mockImplementation(() => {});
    const setGainsightPopoverSpy = jest.spyOn(navigationFacade, 'setGainsightPopover').mockImplementation(() => {});

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const aptrinsicBotSpy = jest.spyOn(aptrinsicService, 'aptrinsicBot').mockImplementation(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    component.toggleGainsightBot();

    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);
    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(true);
    expect(aptrinsicBotSpy).toHaveBeenCalledWith('show');
  });
});
