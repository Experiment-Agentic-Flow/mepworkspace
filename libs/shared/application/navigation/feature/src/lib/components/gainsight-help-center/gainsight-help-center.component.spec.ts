import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { GainsightHelpCenterComponent } from './gainsight-help-center.component';

describe('GainsightHelpCenterComponent', () => {
  let navigationFacade: NavigationFacade;
  let aptrinsicService: AptrinsicService;

  beforeEach(() => {
    navigationFacade = MockService(NavigationFacade, {
      isGainsightBotPopoverVisible$: EMPTY,
      isUserSettingsPopoverVisible$: EMPTY,
      setUserSettingsPopover: jest.fn(),
      setGainsightPopover: jest.fn(),
    });
    aptrinsicService = MockService(AptrinsicService, {
      aptrinsicBot: jest.fn(),
    });

    TestBed.configureTestingModule({
      declarations: [GainsightHelpCenterComponent, MockDirective(TranslocoDirective)],
      providers: [
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection(),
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
    navigationFacade.isGainsightBotPopoverVisible$ = of(false);

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    fixture.detectChanges();

    expect(aptrinsicService.aptrinsicBot).toHaveBeenCalledWith('close');
  });

  it('should not close the aptrinsic bot if the popup should be visible', () => {
    navigationFacade.isGainsightBotPopoverVisible$ = of(true);

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    fixture.detectChanges();

    expect(aptrinsicService.aptrinsicBot).not.toHaveBeenCalledWith('close');
  });

  it('should close the gainsight bot if it is started and shown', () => {
    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    component.isGainsightBotPopoverVisible = true;

    fixture.detectChanges();

    component.toggleGainsightBot();

    expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
  });

  it('should display the gainsight bot if it is not started and shown', () => {
    navigationFacade.isGainsightBotPopoverVisible$ = of(false);
    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    component.toggleGainsightBot();

    expect(navigationFacade.setUserSettingsPopover).toHaveBeenCalledWith(false);
    expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(true);
    expect(aptrinsicService.aptrinsicBot).toHaveBeenCalledWith('show');
    expect(aptrinsicService.aptrinsicBot).toHaveBeenCalledWith('open');
  });
});
