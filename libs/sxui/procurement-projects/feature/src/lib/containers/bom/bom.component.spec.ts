import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { RouterTestingModule } from '@angular/router/testing';
import { BomComponent } from './bom.component';
import { BomItemGridComponent } from '../../components/bom-item-grid/bom-item-grid.component';
import { Navigation, NavigationExtras, Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { BomBreadcrumbsService } from '../../services/bom-breadcrumbs.service';

describe('BomComponent', () => {
  let component: BomComponent;
  let fixture: ComponentFixture<BomComponent>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    const projectsFacadeStub = {
      selectedBom$: EMPTY,
      selectedProject$: of({}),
      bomUnloaded: () => {},
    };

    const toastServiceStub = MockService(ToastService, {
      error: () => {},
    });

    const bomBreadcrumbsServiceStub = MockService(BomBreadcrumbsService, {
      breadcrumbs$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), RouterTestingModule],
      declarations: [BomComponent, MockComponent(MepBreadcrumbComponent), MockComponent(BomItemGridComponent)],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: BomBreadcrumbsService, useFactory: () => bomBreadcrumbsServiceStub },
      ],
    }).compileComponents();
  }));

  const initComponent = () => {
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

    initComponent();

    expect(component).toBeTruthy();
  });

  ['/orders/myorders', '/orders/orderlist', '/ORDERS/MYORDERS', '/ORDERS/ORDERLIST'].forEach((route) => {
    it(`should set displayBreadCrumbs to false when route is ${route}`, () => {
      router = TestBed.inject(Router);
        spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
          previousNavigation: <NavigationExtras>{
            finalUrl: route,
          },
        });

        initComponent();

        expect(component.displayBreadCrumbs).toEqual(false);
    });
  })

  it(`should set displayBreadCrumbs to true when route is bomlist`, () => {
    router = TestBed.inject(Router);
      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/bomlist',
        },
      });

      initComponent();

      expect(component.displayBreadCrumbs).toEqual(true);
  });

  describe('Create Orders Success', () => {
    it('should navigate to the orders page when create orders got success and displayBreadCrumbs is true', () => {
      router = TestBed.inject(Router);
      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/testRoute',
        },
      });
      spyOn(router, 'navigate');

      initComponent();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.breadcrumbs$ = of([{ name: 'selected-bom', path: '/bom' }]);
      fixture = TestBed.createComponent(BomComponent);

      component = fixture.componentInstance;
      fixture.detectChanges();
      component.displayBreadCrumbs = true;

      const bomItemGridComponent = fixture.debugElement
        .query(By.directive(BomItemGridComponent))
        .injector.get(BomItemGridComponent);

      bomItemGridComponent.createOrdersSuccess.emit(['1']);

      expect(router.navigate).toHaveBeenCalledWith(['/orders'], {
        queryParams: Object({ orderIds: ['1'] }),
        state: {
          breadCrumbs: [
            {
              name: 'selected-bom',
              path: '/bom',
            },
          ],
        },
      });
    });

    it('should navigate to the orders page when create orders got success and displayBreadCrumbs is false', () => {
      router = TestBed.inject(Router);
      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/testRoute',
        },
      });
      spyOn(router, 'navigate');

      initComponent();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.breadcrumbs$ = of([{ name: 'selected-bom', path: '/bom' }]);
      fixture = TestBed.createComponent(BomComponent);

      component = fixture.componentInstance;
      fixture.detectChanges();
      component.displayBreadCrumbs = false;

      const bomItemGridComponent = fixture.debugElement
        .query(By.directive(BomItemGridComponent))
        .injector.get(BomItemGridComponent);

      bomItemGridComponent.createOrdersSuccess.emit(['1']);

      expect(router.navigate).toHaveBeenCalledWith(['/orders'], {
        queryParams: Object({ orderIds: ['1'] })
      });
    });
  });

  describe('Create Orders Failure', () => {
    it('should show red toast when create orders got failure', () => {
      router = TestBed.inject(Router);
      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/testRoute',
        },
      });

      initComponent();

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject')
        .withArgs('procurementProjects.projectDetails.bomGrid.createOrdersFailure' as any)
        .and.returnValue(<any>'createOrdersFailure');
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const bomItemGridComponent = fixture.debugElement
        .query(By.directive(BomItemGridComponent))
        .injector.get(BomItemGridComponent);

      bomItemGridComponent.createOrdersFailure.emit();

      expect(toastService.error).toHaveBeenCalledWith('createOrdersFailure');
    });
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
