import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  UserSettingsMenuComponent,
} from '@hcworkspace/shared/application/navigation/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockProvider, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TopNavigationComponent } from './top-navigation.component';

describe('TopNavigationComponent', () => {
  let component: TopNavigationComponent;
  let fixture: ComponentFixture<TopNavigationComponent>;
  let navigationFacade: NavigationFacade;
  let router: Router;

  beforeEach(() => {
    navigationFacade = MockService(NavigationFacade, {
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
      setIsSidebarExpanded: jest.fn().mockReturnValue(true),
    });
    router = MockService(Router, {
      navigate: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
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
          useValue: MockProvider(NAVIGATION_STATE_SERVICE, {
            getHeaderIcon: jest.fn(),
            menuOptions$: of({
              menuTop: [],
              menuBottom: [],
            }),
            headerText$: of('test'),
          }),
        },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TopNavigationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create the TopNavigationComponent', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    initComponent();

    expect(component).toBeTruthy();
  });

  it('should be call unsubscribe when ngOnDestroy is called', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    initComponent();

    const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');

    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should call router.navigate when call goToHome', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    initComponent();
    component.userHome = 'userHome';
    fixture.detectChanges();

    component.goToHome();

    expect(router.navigate).toHaveBeenCalledWith([component.userHome]);
  });

  it('should set IsSidebarExpanded when toggleSidebar is called', async () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    navigationFacade.isSidebarExpanded$ = of(false);

    initComponent();

    await component.toggleSidebar();
    expect(navigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(true);
  });

  it('should set header icon', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    fixture.detectChanges();

    expect(stateService.getHeaderIcon).toHaveBeenCalled();
  });

  it('should set currentTopBarElements to default value if topBarElements$ is undefined', () => {
    navigationFacade.topbarElements$ = of(undefined);
    navigationFacade.isTopbarElementsLoaded$ = of(true);

    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    initComponent();

    expect(component.currentTopBarElements).toEqual({
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: true,
      isGainsightHidden: false,
      isUserSettingsHidden: false,
    });
  });

  it('should set currentTopBarElements to topbarElements$ value if this has value', () => {
    navigationFacade.topbarElements$ = of({
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    });
    navigationFacade.isTopbarElementsLoaded$ = of(true);

    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');

    initComponent();

    expect(component.currentTopBarElements).toEqual({
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    });
  });

  it('should show headerText for livecount application', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jest.fn(() => 'test');
    stateService.headerText$ = of('Header-Text');

    initComponent();
    component.ngOnInit();

    const emits = [];
    component.headerText$.subscribe((headerText) => {
      emits.push(headerText);
    });

    expect(emits[0]).toEqual('Header-Text');
  });
});
