import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { EMPTY } from 'rxjs';

import { MockComponent, MockProvider, MockService } from 'ng-mocks';
import { DxTooltipComponent } from 'devextreme-angular';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as dialog from 'devextreme/ui/dialog';

import { AptrinsicService } from '@hcworkspace/gainsight';

import { UserSettingsMenuComponent } from './user-settings-menu.component';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';

const originalCustomDialog = dialog.custom;

describe('UserSettingsMenuComponent', () => {
  beforeEach(async () => {
    (dialog as any).custom = originalCustomDialog;

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule],
      declarations: [UserSettingsMenuComponent, MockComponent(DxTooltipComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () =>
            MockProvider(NAVIGATION_STATE_SERVICE, {
              isAuthenticated$: EMPTY,
              userName$: EMPTY,
              companyName$: EMPTY,
              showMcaa$: EMPTY,
              mcaaDetails$: EMPTY,
              showMyTrimbleAccountMenuLink$: EMPTY,
              myTrimbleAccountURI$: EMPTY,
              isTrimbleAdmin$: EMPTY,
              isSettingsEnabled$: EMPTY,
              logout() {},
            }),
        },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService, { aptrinsicBot() {} }) },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set clickedInside to true when clickedInside() is called', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.clickInside();

    expect(component.clickedInside).toBeTruthy();
  });

  it('should set clickedInside to false when clickout() is called', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = true;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
  });

  it('should set clickedInside to false when clickoutInFrame() is called', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = true;

    fixture.detectChanges();
    component.clickoutInIframe();

    expect(component.clickedInside).toBeFalsy();
  });

  it('should set clickedInside and userSettingsPopupVisible when clickout() is called and clickedInside is false', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = false;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(component.userSettingsPopupVisible).toBeFalsy();
  });

  it('should invert popupvisible', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.closePopover();

    fixture.detectChanges();
    expect(component.userSettingsPopupVisible).toBeFalsy();

    component.togglePopover();
    fixture.detectChanges();

    fixture.detectChanges();
    expect(component.userSettingsPopupVisible).toBeTruthy();
  });

  it('should logout using the state service logout method when dialog is confirmed', fakeAsync(() => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.returnValue({
      show() {
        return Promise.resolve(true);
      },
    }));
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.logout = jasmine.createSpy('logout', () => {});

    component.logout();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
    expect(stateService.logout).toHaveBeenCalled();
  }));

  it('should not logout using the state service logout method when dialog is canceled', fakeAsync(() => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.returnValue({
      show() {
        return Promise.resolve(false);
      },
    }));
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.logout = jasmine.createSpy('logout', () => {});

    component.logout();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
    expect(stateService.logout).not.toHaveBeenCalled();
  }));

  describe('Aptrinsic Bot', () => {
    it('should call aptrinsicBot with parameter start', () => {
      const aptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.aptrinsicBot = jasmine.createSpy('aptrinsicBot', () => {});

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      component.startGainsightBot();

      expect((aptrinsicService.aptrinsicBot as jasmine.Spy).calls.mostRecent().args[0]).toEqual('start');
    });

    it('should call aptrinsicBot with parameter get', () => {
      const aptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.aptrinsicBot = jasmine.createSpy('aptrinsicBot', () => {});

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      component.getGainsightBot();

      expect((aptrinsicService.aptrinsicBot as jasmine.Spy).calls.mostRecent().args[0]).toEqual('get');
    });

    it('should call aptrinsicBot with parameter hide', () => {
      const aptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.aptrinsicBot = jasmine.createSpy('aptrinsicBot', () => {});

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      component.hideGainsightBot();

      expect((aptrinsicService.aptrinsicBot as jasmine.Spy).calls.mostRecent().args[0]).toEqual('hide');
    });
  });

  describe('Gainsight Menu Booleans', () => {
    it('should start the gainsight bot if it has not already started and should not call getGainsightBot', () => {
      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      const startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {
        component.isGainsightBotStarted = true;
        component.isGainsightBotShown = true;
      });

      const getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {
        component.isGainsightBotShown = true;
      });

      component.isGainsightBotStarted = false;
      component.isGainsightBotShown = false;

      fixture.detectChanges();

      component.toggleGainsightBot();

      fixture.detectChanges();

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeTruthy();
      expect(startSpy).toHaveBeenCalled();
      expect(getSpy).not.toHaveBeenCalled();
    });

    it('should get the gainsight bot if it has already started but not shown and should not call startGainsightBot', () => {
      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      const startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {
        component.isGainsightBotStarted = true;
        component.isGainsightBotShown = true;
      });

      const getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {
        component.isGainsightBotShown = true;
      });

      component.isGainsightBotStarted = true;
      component.isGainsightBotShown = false;

      fixture.detectChanges();

      component.toggleGainsightBot();

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeTruthy();
      expect(startSpy).not.toHaveBeenCalled();
      expect(getSpy).toHaveBeenCalled();
    });

    it('should hide the gainsight bot if it is started and shown', () => {
      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      const startSpy = spyOn(component, 'startGainsightBot').and.callFake(() => {
        component.isGainsightBotStarted = true;
        component.isGainsightBotShown = true;
      });

      const getSpy = spyOn(component, 'getGainsightBot').and.callFake(() => {
        component.isGainsightBotShown = true;
      });

      const hideSpy = spyOn(component, 'hideGainsightBot').and.callFake(() => {
        component.isGainsightBotShown = false;
      });

      component.isGainsightBotStarted = true;
      component.isGainsightBotShown = true;
      component.isGainsightIconHidden = false;

      fixture.detectChanges();

      component.toggleGainsightBot();

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeFalsy();
      expect(startSpy).not.toHaveBeenCalled();
      expect(getSpy).not.toHaveBeenCalled();
      expect(hideSpy).toHaveBeenCalled();
    });

    it('StartGainsightBotDone should set isGainsightBotStarted and isGainsightBotShown to true', () => {
      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      component.isGainsightBotStarted = false;
      component.isGainsightBotShown = false;

      component.startGainsightBotDone();

      expect(component.isGainsightBotStarted).toBeTruthy();
      expect(component.isGainsightBotShown).toBeTruthy();
    });

    it('GetGainsightBotDone should set isGainsightBotShown to true', () => {
      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      component.isGainsightBotStarted = false;
      component.isGainsightBotShown = false;

      component.getGainsightBotDone();

      expect(component.isGainsightBotStarted).toBeFalsy();
      expect(component.isGainsightBotShown).toBeTruthy();
    });
  });

  describe('MCAA Settings', () => {
    it('should call router.navigate when "addMcaaToken()" is called', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.addMcaaToken();

      expect(navigateSpy).toHaveBeenCalledWith(['/mcaaauthentication']);
    });

    it('should not call router.navigate when "addMcaaToken()" is called but user is on the same page', fakeAsync(() => {
      const router = TestBed.inject(Router);
      const navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;

      spyOn<any>(component, 'getWindow').and.returnValue({ location: { href: 'mcaaauthentication' } });

      fixture.detectChanges();
      flush();

      component.addMcaaToken();

      expect(navigateByUrlSpy).toHaveBeenCalled();
    }));

    it('should set is popupvisible to false when  "addMcaaToken()" is called', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;
      component.userSettingsPopupVisible = true;
      fixture.detectChanges();

      component.addMcaaToken();

      expect(component.userSettingsPopupVisible).toEqual(false);
      expect(navigateSpy).toHaveBeenCalled();
    });
  });
});
