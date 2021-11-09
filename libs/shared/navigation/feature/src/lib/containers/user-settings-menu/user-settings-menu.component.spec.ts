import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import * as dialog from 'devextreme/ui/dialog';
import { MockComponent, MockProvider, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';
import { UserSettingsMenuComponent } from './user-settings-menu.component';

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
              menuOptions$: EMPTY,
              logout() {},
              getHeaderIcon() {
                return '';
              },
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              topbarElements$: EMPTY,
              isUserSettingsPopoverVisible$: EMPTY,
              isGainsightBotPopoverVisible$: EMPTY,
              userSettings$: EMPTY,
              setGainsightPopover() {},
              toggleUserSettingsPopover() {},
              setUserSettingsPopover() {},
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set gainsight observables to undefined when topbarElements is undefined', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.topbarElements$ = of(undefined);

    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.isGainsightHidden$.subscribe((isGainsightHidden) => emits.push(isGainsightHidden));
    component.isUserSettingsHidden$.subscribe((isUserSettingsHidden) => emits.push(isUserSettingsHidden));

    expect(emits[0]).toEqual(undefined);
    expect(emits[1]).toEqual(undefined);
  });

  it('should set isGainsightBotPopoverVisible with value from state', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = of(true);

    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isGainsightPopoverVisible).toEqual(true);
  });

  it('should set isUserSettingsPopoverVisible with value from state', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isUserSettingsPopoverVisible$ = of(true);

    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isUserSettingsPopoverVisible).toEqual(true);
  });

  it('should set gainsight observables with values from navigation state', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.topbarElements$ = of({
      isGainsightHidden: true,
      isUserSettingsHidden: true,
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
    });

    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.isGainsightHidden$.subscribe((isGainsightHidden) => emits.push(isGainsightHidden));
    component.isUserSettingsHidden$.subscribe((isUserSettingsHidden) => emits.push(isUserSettingsHidden));

    expect(emits[0]).toEqual(true);
    expect(emits[1]).toEqual(true);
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

  it('should set clickedInside and dispatch actions when clickout() is called and clickedInside is false', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = false;

    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});

    fixture.detectChanges();
    component.isUserSettingsPopoverVisible = true;
    component.isGainsightPopoverVisible = true;
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);
    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(false);
  });

  it('should set clickedInside and not dispatch actions when clickout() is called and clickedInside is false and popovers are already hidden', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = false;

    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(setUserSettingsPopoverSpy).not.toHaveBeenCalled();
    expect(setGainsightPopoverSpy).not.toHaveBeenCalled();
  });

  it('should set clickedInside and not dispatch actions when clickout() is called and clickedInside is true', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = true;

    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(setUserSettingsPopoverSpy).not.toHaveBeenCalled();
    expect(setGainsightPopoverSpy).not.toHaveBeenCalled();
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

  it('should toggle the popover', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;

    const navigationFacade = TestBed.inject(NavigationFacade);
    const setGainsightPopoverSpy = spyOn(navigationFacade, 'setGainsightPopover').and.callFake(() => {});
    const toggleUserSettingsPopoverSpy = spyOn(navigationFacade, 'toggleUserSettingsPopover').and.callFake(() => {});

    component.togglePopover();
    fixture.detectChanges();

    expect(setGainsightPopoverSpy).toHaveBeenCalledWith(false);
    expect(toggleUserSettingsPopoverSpy).toHaveBeenCalled();
  });
});
