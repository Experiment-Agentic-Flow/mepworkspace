import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  UserSettingsMenuComponent,
} from '@hcworkspace/shared/application/navigation/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockProvider, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TopNavigationComponent } from './top-navigation.component';

describe('TopNavigationComponent', () => {
  beforeEach(async () => {
    const activatedRouteStub: ActivatedRoute = <any>{
      firstChild: {
        firstChild: {
          snapshot: {
            data: {
              get topBarElements() {
                return <TopBarElements>{
                  isToggleAndTitleHidden: true,
                  isApplicationIconInteractive: true,
                  isGainsightHidden: true,
                  isUserSettingsHidden: true,
                };
              },
              get menuType() {
                return 'Home';
              },
              get isSidebarShown() {
                return false;
              },
            },
          },
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        TopNavigationComponent,
        MockComponent(DxTooltipComponent),
        MockComponent(UserSettingsMenuComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () =>
            MockProvider(NAVIGATION_STATE_SERVICE, {
              getHeaderIcon() {
                return 'test';
              },
              menuOptions$: of({
                menuTop: [],
                menuBottom: [],
              }),
              headerText$: of('test'),
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              isTopbarElementsLoaded$: EMPTY,
              menuType$: of('Estimates'),
              homeRoute$: of('/estimates'),
              isSidebarExpanded$: of(true),
              topbarElements$: of({
                isToggleAndTitleHidden: false,
                isApplicationIconInteractive: false,
                isGainsightHidden: false,
                isUserSettingsHidden: false,
              }),
              setIsSidebarExpanded() {},
            }),
        },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
      ],
    }).compileComponents();
  });

  it('should create the TopNavigationComponent', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;

    expect(subject).toBeTruthy();
  });

  it('should be call unsubscribe when ngOnDestroy is called', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const component = fixture.componentInstance;

    const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should call router.navigate when call goToHome', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    subject.userHome = 'userHome';

    subject.goToHome();

    expect(routerSpy).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith([subject.userHome]);
  });

  it('should set IsSidebarExpanded when toggleSidebar is called', async () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isSidebarExpanded$ = of(false);
    const setIsSidebarExpandedSpy = spyOn(navigationFacade, 'setIsSidebarExpanded');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    await component.toggleSidebar();

    expect(setIsSidebarExpandedSpy).toHaveBeenCalledWith(true);
  });

  it('should set header icon', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    fixture.detectChanges();

    expect(stateService.getHeaderIcon).toHaveBeenCalled();
  });

  it('should set currentTopBarElements to default value if topBarElements$ is undefined', () => {
    const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.topbarElements$ = of(undefined);
    navigationFacade.isTopbarElementsLoaded$ = of(true);

    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.currentTopBarElements).toEqual({
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: true,
      isGainsightHidden: false,
      isUserSettingsHidden: false,
    });
  });

  it('should set currentTopBarElements to topbarElements$ value if this has value', () => {
    const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.topbarElements$ = of({
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    });
    navigationFacade.isTopbarElementsLoaded$ = of(true);

    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.currentTopBarElements).toEqual({
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    });
  });

  it('should show headerText for livecount application', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');
    stateService.headerText$ = of('Header-Text');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();
    subject.ngOnInit();

    const emits = [];
    subject.headerText$.subscribe((headerText) => {
      emits.push(headerText);
    });

    expect(emits[0]).toEqual('Header-Text');
  });
});
