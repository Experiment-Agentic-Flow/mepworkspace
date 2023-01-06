import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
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
              setGainsightPopover() {},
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

  it('should hide the aptrinsic bot if the popup should not be visible', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = of(false);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const aptrinsicBotSpy = spyOn(aptrinsicService, 'aptrinsicBot').and.callFake(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    fixture.detectChanges();

    expect(aptrinsicBotSpy).toHaveBeenCalledWith('hide');
  });

  it('should not hide the aptrinsic bot if the popup should be visible', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = of(true);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const aptrinsicBotSpy = spyOn(aptrinsicService, 'aptrinsicBot').and.callFake(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    fixture.detectChanges();

    expect(aptrinsicBotSpy).not.toHaveBeenCalledWith('hide');
  });

  it('should call aptrinsicBot with parameter start', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});

    const aptrinsicService = TestBed.inject(AptrinsicService);
    aptrinsicService.aptrinsicBot = jasmine.createSpy('aptrinsicBot', () => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.startGainsightBot();

    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);

    expect((aptrinsicService.aptrinsicBot as jasmine.Spy).calls.mostRecent().args[0]).toEqual('start');
  });

  it('should call aptrinsicBot with parameter get', () => {
    const aptrinsicService = TestBed.inject(AptrinsicService);
    aptrinsicService.aptrinsicBot = jasmine.createSpy('aptrinsicBot', () => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.getGainsightBot();

    expect((aptrinsicService.aptrinsicBot as jasmine.Spy).calls.mostRecent().args[0]).toEqual('get');
  });

  it('should start the gainsight bot if it has not already started and should not call getGainsightBot', () => {
    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;

    component.isGainsightBotStarted = false;

    const startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {});
    const getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {});

    component.toggleGainsightBot();

    fixture.detectChanges();

    expect(startSpy).toHaveBeenCalled();
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should get the gainsight bot if it has already started but not shown and should not call startGainsightBot', () => {
    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    component.isGainsightBotStarted = true;
    component.isGainsightBotPopoverVisible = false;

    const startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {});
    const getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {});

    fixture.detectChanges();

    component.toggleGainsightBot();

    expect(component.isGainsightBotStarted).toBeTruthy();
    expect(startSpy).not.toHaveBeenCalled();
    expect(getSpy).toHaveBeenCalled();
  });

  it('should hide the gainsight bot if it is started and shown', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    component.isGainsightBotStarted = true;
    component.isGainsightBotPopoverVisible = true;

    const startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {});
    const getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {});

    fixture.detectChanges();

    component.toggleGainsightBot();

    expect(component.isGainsightBotStarted).toBeTruthy();
    expect(startSpy).not.toHaveBeenCalled();
    expect(getSpy).not.toHaveBeenCalled();
    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(false);
  });

  it('startGainsightBotDone should set isGainsightBotStarted, hide user popover and show gainsight popover ', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.startGainsightBotDone();

    expect(component.isGainsightBotStarted).toBeTruthy();
    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);
    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(true);
  });

  it('GetGainsightBotDone should set isGainsightBotShown to true', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const aptrinsicBotSpy = spyOn(aptrinsicService, 'aptrinsicBot').and.callFake(() => {});

    const fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.getGainsightBotDone();

    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);
    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(true);
    expect(aptrinsicBotSpy).toHaveBeenCalledWith('show');
  });
});
