import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { NavigationStateService } from './module-services/navigation-state.service';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import DevExpress from 'devextreme';
import { Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;
import { Directive, ElementRef, Input, Renderer2 } from "@angular/core";

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let projectsFacade: SxmobileProjectsFacade;
  let renderer2: Renderer2;
  let elementRef: ElementRef;
  let quickListItemCount$: Subject<number>;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };
  const navigationStateServiceStub = {
    tabletView: false,
    projectsDropdownVisible: false,
    projectsDropdownHiddenUrls: [],
    projectId$: new BehaviorSubject<string>('projectId'),
  };

  beforeEach(async () => {
    const mockElement = document.createElement('div');
    mockElement.innerHTML = '<div id="quick-list"></div>';
    quickListItemCount$ = new Subject<number>();

    projectsFacade = MockService(SxmobileProjectsFacade, {
      allUserProjects$: of(),
      allUserProjectsItems$: of(),
      getQuickListItemCount$: quickListItemCount$,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
        DxSelectBoxModule,
        DxTemplateModule,
      ],
      declarations: [
        AppComponent,
        MockComponent(LayoutComponent),
        MepSpinnerDirectiveStub
      ],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout: () => true,
            }),
        },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket: () => {},
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        {
          provide: NavigationStateService,
          useFactory: () => MockService<NavigationStateService>(NavigationStateService, navigationStateServiceStub),
        },
        { provide: SxmobileProjectsFacade, useValue: projectsFacade },
        { provide: Renderer2, useValue: {
            createElement: jest.fn(),
            addClass: jest.fn(),
            appendChild: jest.fn(),
            setProperty: jest.fn(),
            setStyle: jest.fn(),
          }},
        { provide: ElementRef, useValue: { nativeElement: mockElement } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    renderer2 = TestBed.inject(Renderer2);
    elementRef = TestBed.inject(ElementRef);
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('it should change Project', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

    component.changeProject({ value: '4' } as ValueChangedEvent);

    expect(routerSpy).toHaveBeenCalledWith(['/projects/4']);
  });

  it('should set allUserProjectsItems$', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.allUserProjectsItems$ = of(mockProjects as ProcurementProject[]);
    component.ngOnInit();
    expect(component.allUserProjectsItems).toEqual(mockProjects);
  });

  it('should set id on dx-overlay-wrapper when content is ready', () => {
    const mockAttr = jest.fn();
    const mockEvent = {
      component: {
        _popup: {
          $wrapper: () => ({
            attr: mockAttr,
          }),
        },
      },
    };

    component.onContentReady(mockEvent);

    expect(mockAttr).toHaveBeenCalledWith('id', 'headerDropdownOverlay');
  });

  it('should not throw error if event or popup is null or undefined', () => {
    expect(() => component.onContentReady(null)).not.toThrow();

    const mockEventWithNoPopup = { component: {} };
    expect(() => component.onContentReady(mockEventWithNoPopup)).not.toThrow();
  });

  [true, false].forEach((visible) => {
    it(`should return projectsDropdownVisible() value when projectsDropdownVisible is ${visible} in NavigationStateService`, () => {
      const service = TestBed.inject(NavigationStateService);
      service.projectsDropdownVisible = visible;
      expect(component.projectsDropdownVisible()).toBe(visible);
    });
  });

  describe('updateBadge', () => {

    it('should create badge element and set text content when it does not exist', () => {
      const mockElement = document.createElement('div');
      mockElement.setAttribute('id', 'quick-list');
      elementRef.nativeElement.appendChild(mockElement);
      const badgeElement = document.createElement('span');
      badgeElement.setAttribute('class', 'quick-list-badge');
      badgeElement.setAttribute('style', 'display: block;');
      badgeElement.innerHTML = '5';
      jest.spyOn(elementRef.nativeElement, 'querySelector').mockReturnValueOnce(null);

      jest.spyOn(renderer2, 'createElement').mockReturnValue(badgeElement);
      const setPropertySpy = jest.spyOn((component as any).renderer, 'setProperty');
      const addClassSpy = jest.spyOn((component as any).renderer, 'addClass');

      component['updateBadge'](mockElement, 5);

      expect(addClassSpy).toHaveBeenCalledWith(expect.any(HTMLElement), 'quick-list-badge');
      expect(setPropertySpy).toHaveBeenCalledWith(badgeElement, 'textContent', '5');
    });

    it('should update existing badge element and hide it when itemCount is 0', () => {
      const mockElement = document.createElement('div');
      mockElement.setAttribute('id', 'quick-list');
      elementRef.nativeElement.appendChild(mockElement);
      const badgeElement = document.createElement('span');
      badgeElement.setAttribute('class', 'quick-list-badge');
      badgeElement.setAttribute('style', 'display: none;');
      badgeElement.innerHTML = '0';
      jest.spyOn(elementRef.nativeElement, 'querySelector').mockReturnValueOnce(null);

      jest.spyOn(renderer2, 'createElement').mockReturnValue(badgeElement);
      const setPropertySpy = jest.spyOn((component as any).renderer, 'setProperty');
      const addClassSpy = jest.spyOn((component as any).renderer, 'addClass');

      component['updateBadge'](mockElement, 0);

      expect(addClassSpy).toHaveBeenCalledWith(expect.any(HTMLElement), 'quick-list-badge');
      expect(setPropertySpy).toHaveBeenCalledWith(badgeElement, 'textContent', '0');
    });
  });
});
