import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { BomComponent } from './bom.component';
import { BomItemGridComponent } from '../../components/bom-item-grid/bom-item-grid.component';
import { Navigation, NavigationExtras, Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { BomBreadcrumbsService } from '../../services/bom-breadcrumbs.service';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { PhaseTypeEnum } from '@hcworkspace/sxui/orders/model';

describe('BomComponent', () => {
  let component: BomComponent;
  let fixture: ComponentFixture<BomComponent>;
  let router: Router;
  let mockBom: BomModel;
  let projectFacade: SxuiProjectsFacade;

  beforeEach(waitForAsync(() => {
    const projectsFacadeStub = {
      selectedBom$: EMPTY,
      selectedProject$: of({}),
      bomUnloaded: () => {},
      bomSelected: () => {}
    };

    const toastServiceStub = MockService(ToastService, {
      error: () => {},
    });

    const bomBreadcrumbsServiceStub = MockService(BomBreadcrumbsService, {
      projectBreadCrumbs$: EMPTY,
      myQuotesAndOrdersBreadCrumbs$: EMPTY,
      orderListBreadCrumbs$: EMPTY
    });

    mockBom = {
      id: '1',
      name: 'test BOM',
      description: 'Description of the test BOM',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, RouterTestingModule
      ],
      declarations: [BomComponent, MockComponent(MepBreadcrumbComponent), MockComponent(BomItemGridComponent)],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: BomBreadcrumbsService, useFactory: () => bomBreadcrumbsServiceStub },
      ],
    }).compileComponents();
  }));

  afterEach(() => {
    sessionStorage.clear();
  });

  const initComponent = () => {
    projectFacade = TestBed.inject(SxuiProjectsFacade);
    projectFacade.bom$ = of(mockBom);

    fixture = TestBed.createComponent(BomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create', () => {
    router = TestBed.inject(Router);
      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
        finalUrl: 'test-router',
      },
    });

    sessionStorage.setItem('previousRoute', JSON.stringify({route: 'test-router'}));

    initComponent();

    expect(component).toBeTruthy();
  });

  it('should call bomSelected when a bom was selected', () => {
    router = TestBed.inject(Router);

    spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
      previousNavigation: <NavigationExtras>{
        finalUrl: 'testRoute',
      },
    });
    spyOn(router, 'navigate');

    sessionStorage.setItem('previousRoute', JSON.stringify({ route: 'testRoute' }));

    initComponent();
    spyOn(projectFacade, 'bomSelected');

    fixture = TestBed.createComponent(BomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(projectFacade.bomSelected).toHaveBeenCalledWith(mockBom);
  });

  describe('Create Orders Success', () => {
    ['/orders/myquotesandorders', '/bom', '/myboms', '/orders/quoteandorderlist', 'testRoute'].forEach((route) => {
      it('should navigate to the orders page when create orders got success', () => {
        router = TestBed.inject(Router);
        spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
          previousNavigation: <NavigationExtras>{
            finalUrl: route,
          },
        });
        spyOn(router, 'navigate');

        sessionStorage.setItem('previousRoute', JSON.stringify({ route: route }));
        initComponent();

        const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);

        bomBreadcrumbsService.projectBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
        bomBreadcrumbsService.myQuotesAndOrdersBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
        bomBreadcrumbsService.myBomsBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
        bomBreadcrumbsService.orderListBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
        bomBreadcrumbsService.searchBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);

        fixture = TestBed.createComponent(BomComponent);

        component = fixture.componentInstance;
        fixture.detectChanges();

        const bomItemGridComponent = fixture.debugElement
          .query(By.directive(BomItemGridComponent))
          .injector.get(BomItemGridComponent);

        bomItemGridComponent.createOrdersSuccess.emit(['1']);

        expect(router.navigate).toHaveBeenCalledWith(['/orders'], {
          queryParams: Object({ ids: ['1'] }),
          state: {
            breadCrumbs: [
              {
                id: 'test-id',
                name: 'selected-bom',
                path: '/bom',
              },
            ],
          },
        });
      });
    });
  });

  describe('Create Orders Failure', () => {
    [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach(value => {
      it(`should show red toast when create ${value} got failure`, () => {
        router = TestBed.inject(Router);
        spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
          previousNavigation: <NavigationExtras>{
            finalUrl: '/testRoute',
          },
        });
  
        sessionStorage.setItem('previousRoute', JSON.stringify({route: '/testRoute'}));
        initComponent();
  
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translateObject')
          .withArgs(`procurementProjects.projectDetails.bomGrid.create${value}sFailure` as any)
          .and.returnValue(<any>`create${value}sFailure`);
        const toastService = TestBed.inject(ToastService);
        spyOn(toastService, 'error');
        const bomItemGridComponent = fixture.debugElement
          .query(By.directive(BomItemGridComponent))
          .injector.get(BomItemGridComponent);
  
        bomItemGridComponent.createOrdersFailure.emit(value);
  
        expect(toastService.error).toHaveBeenCalledWith(`create${value}sFailure`);
      });
    });
  });

  describe('Bread Crumbs', () => {
    [true, false].forEach((searchOpenedFromBomPage) => {
      it('should setup right bread crumbs for search case', () => {
        const bomBreadCrumb = {
          id: 'bom-id',
          name: 'selected-bom',
          path: '/bom',
        }

        const searchBreadCrumb = {
          id: 'search-id',
          name: 'search',
          path: '/search',
        }

        router = TestBed.inject(Router);
          spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
            previousNavigation: <NavigationExtras>{
              finalUrl: '/search',
            },
          });
          spyOn(router, 'navigate');

          sessionStorage.setItem('previousRoute', JSON.stringify({ route: '/search' }));

          const projectFacade = TestBed.inject(SxuiProjectsFacade);
          projectFacade.searchOpenedFromBomPage$ = of(searchOpenedFromBomPage);

          initComponent();

          const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);

          bomBreadcrumbsService.projectBreadCrumbs$ = of([bomBreadCrumb]);
          bomBreadcrumbsService.searchBreadCrumbs$ = of([searchBreadCrumb]);

          fixture = TestBed.createComponent(BomComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();

          const bomItemGridComponent = fixture.debugElement
            .query(By.directive(BomItemGridComponent))
            .injector.get(BomItemGridComponent);

          bomItemGridComponent.createOrdersSuccess.emit(['1']);

          expect(router.navigate).toHaveBeenCalledWith(['/orders'], {
            queryParams: Object({ ids: ['1'] }),
            state: {
              breadCrumbs: searchOpenedFromBomPage ? [bomBreadCrumb, searchBreadCrumb] : [searchBreadCrumb],
            },
          });
      });
    })
  });

  // describe('Destroy', () => {
  //   it('should clear the currently selected BOM', () => {
  //     const projectsFacade = TestBed.inject(SxuiProjectsFacade);
  //     projectsFacade.bomUnloaded = jasmine.createSpy('bomUnloaded');

  //     fixture = TestBed.createComponent(BomComponent);
  //     component = fixture.componentInstance;

  //     fixture.destroy();

  //     expect(projectsFacade.bomUnloaded).toHaveBeenCalled();
  //   })
  // });
});
