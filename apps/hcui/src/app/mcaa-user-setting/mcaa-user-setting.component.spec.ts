import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { McaaUserSettingComponent } from './mcaa-user-setting.component';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Discriminator, Region } from '@hcworkspace/shared/application-settings/model';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('McaaUserSettingComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [McaaUserSettingComponent, MockDirective(TranslocoDirective)],
      providers: [
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              setUserSettingsPopover() {},
            }),
        },
        {
          provide: McaaFacade,
          useFactory: () => MockService(McaaFacade, { mcaaAuthDetails$: EMPTY }),
        },
        {
          provide: ApplicationSettingsApi,
          useFactory: () => MockService(ApplicationSettingsApi, { region: signal<Region>(null) }),
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should call router.navigate when "addMcaaToken()" is called', () => {
    const router = TestBed.inject(Router);

    const navigateSpy = jest.spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.addMcaaToken();

    expect(navigateSpy).toHaveBeenCalledWith(['/mcaaauthentication']);
  });

  it('should not call router.navigate when "addMcaaToken()" is called but user is on the same page', () => {
    jest.useFakeTimers();
    const router = TestBed.inject(Router);
    const navigateByUrlSpy = jest.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;

    jest.spyOn(component as any, 'getWindow').mockReturnValue({ location: { href: 'mcaaauthentication' } });

    fixture.detectChanges();
    jest.runAllTimers();

    component.addMcaaToken();

    expect(navigateByUrlSpy).toHaveBeenCalled();
  });

  it('should trigger a setUserSettingsPopover action with false when "addMcaaToken()" is called', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = jest
      .spyOn(navigationFacade, 'setUserSettingsPopover')
      .mockImplementation(() => {});

    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.addMcaaToken();

    expect(navigateSpy).toHaveBeenCalled();
    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);
  });

  [
    {
      region: Discriminator.US,
      companySettings: Discriminator.US as Region,
    },
    {
      region: Discriminator.CA,
      companySettings: Discriminator.CA as Region,
    },
    {
      region: Discriminator.UK,
      companySettings: Discriminator.UK as Region,
    },
  ].forEach(({ region, companySettings }) => {
    it(`should set component region to ${region} when applicationSettings is ${companySettings}`, () => {
      const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
      Object.defineProperty(applicationSettingsApi, 'region', {
        get: jest.fn(() => signal(companySettings)),
      });

      const fixture = TestBed.createComponent(McaaUserSettingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.region()).toEqual(region);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      const fixture = TestBed.createComponent(McaaUserSettingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(component.unsubscribe, 'next');
      jest.spyOn(component.unsubscribe, 'complete');

      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
      expect(component.unsubscribe.complete).toHaveBeenCalled();
    });
  });
});
