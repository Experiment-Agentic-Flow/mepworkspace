import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { of } from 'rxjs';
import { OrdersComponent } from './orders.component';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';

describe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;
  const projectsFacadeStub = {
    selectedProject$: of({}),
    selectedBom$: of({}),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
      declarations: [
        OrdersComponent,
        MockComponent(OrderDetailsComponent),
        MockComponent(OrderItemsComponent),
        MockComponent(NavigationBreadcrumbsComponent),
        MockComponent(MepToolbarComponent),
      ],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Breadcrumbs', () => {
    const mockTranslate = (key, value) => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('translateObject')
        .withArgs(jasmine.any(String))
        .and.returnValue('')
        .withArgs(key)
        .and.returnValue(value);
    };

    it('should contain a link for root projects that displays a translated name and the route', () => {
      mockTranslate('procurementProjects.projects', 'translated-projects');

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ id: '001', name: 'selected-project' } as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'translated-projects',
            path: '/projects',
          },
        ])
      );
    });

    it('should contain a link for the selected project that displays the project name and the route', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ id: '001', name: 'selected-project' } as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'selected-project',
            path: '/projects/001',
          },
        ])
      );
    });

    it('should contain a link for bom list that displays a translated name and the route', () => {
      mockTranslate('procurementProjects.bomList', 'translated-bom-list');

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({} as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'translated-bom-list',
            path: '/bomlist',
          },
        ])
      );
    });

    it('should contain a link to the project', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'test-project',
            path: '/projects/undefined',
          },
        ])
      );
    });
  });
});
