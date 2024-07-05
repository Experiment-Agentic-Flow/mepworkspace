import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockProvider, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';
import { UserSettingsMenuComponent } from './user-settings-menu.component';
import { SxmobileConfig } from "@hcworkspace/shared/application/navigation/feature";

describe('UserSettingsMenuComponent', () => {
  let navigationFacade: NavigationFacade;

  beforeEach(async () => {
    navigationFacade = MockService(NavigationFacade);
    spyOnAllFunctions(navigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = EMPTY;
    navigationFacade.isUserSettingsPopoverVisible$ = EMPTY;
    navigationFacade.topbarElements$ = EMPTY;
    navigationFacade.userSettings$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [UserSettingsMenuComponent, MockComponent(DxTooltipComponent)],
      providers: [
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () =>
            MockProvider(NAVIGATION_STATE_SERVICE, {
              isAuthenticated$: EMPTY,
              canSignOut$: EMPTY,
              userName$: EMPTY,
              companyName$: EMPTY,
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
          useValue: navigationFacade,
        },
        {
          provide: SxmobileConfig,
          useFactory: () => MockService(SxmobileConfig, { sxmobile: false }),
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
    navigationFacade.isGainsightBotPopoverVisible$ = of(true);

    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isGainsightPopoverVisible).toEqual(true);
  });

  it('should set isUserSettingsPopoverVisible with value from state', () => {
    navigationFacade.isUserSettingsPopoverVisible$ = of(true);

    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isUserSettingsPopoverVisible).toEqual(true);
  });

  [true, false].forEach((canSignOut) => {
    it(`should set canSignOut with value from state = "${canSignOut}"`, (done) => {
      const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
      stateService.canSignOut$ = of(canSignOut);

      const fixture = TestBed.createComponent(UserSettingsMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.canSignOut$.subscribe((signOut) => {
        expect(signOut).toEqual(canSignOut);
        done();
      });
    });
  });

  it('should set gainsight observables with values from navigation state', () => {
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

    fixture.detectChanges();
    component.isUserSettingsPopoverVisible = true;
    component.isGainsightPopoverVisible = true;
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(navigationFacade.setUserSettingsPopover).toHaveBeenCalledWith(false);
    expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
  });

  it('should set clickedInside and not dispatch actions when clickout() is called and clickedInside is false and popovers are already hidden', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = false;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();

    expect(navigationFacade.setUserSettingsPopover).not.toHaveBeenCalled();
    expect(navigationFacade.setGainsightPopover).not.toHaveBeenCalled();
  });

  it('should set clickedInside and not dispatch actions when clickout() is called and clickedInside is true', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = true;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(navigationFacade.setUserSettingsPopover).not.toHaveBeenCalled();
    expect(navigationFacade.setGainsightPopover).not.toHaveBeenCalled();
  });

  it('should logout using the state service logout method when dialog is confirmed', fakeAsync(() => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.returnValue({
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

    const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.returnValue({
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

    component.togglePopover();
    fixture.detectChanges();

    expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
    expect(navigationFacade.toggleUserSettingsPopover).toHaveBeenCalled();
  });

  it('should set sxmobileIcons', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;
    component['sxmobileConfig'].sxmobile = true;
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getNavSettingsIcons = jasmine.createSpy('getNavSettingsIcons', () => <{ path: string; name: string }[]>{});

    component.ngOnInit();

    expect(stateService.getNavSettingsIcons).toHaveBeenCalled();
  });

  it('should handle iconClick', () => {
    const fixture = TestBed.createComponent(UserSettingsMenuComponent);
    const component = fixture.componentInstance;

    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.iconClick = jasmine.createSpy('iconClick', () => {});

    component.iconClick('cart');

    expect(stateService.iconClick).toHaveBeenCalled();
  });
});
