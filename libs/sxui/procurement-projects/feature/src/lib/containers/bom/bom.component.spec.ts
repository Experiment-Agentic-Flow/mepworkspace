import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/legacy/ui';
import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { RouterTestingModule } from '@angular/router/testing';
import { BomComponent } from './bom.component';
import { BomItemGridComponent } from '../../components/bom-item-grid/bom-item-grid.component';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('BomComponent', () => {
  let component: BomComponent;
  let fixture: ComponentFixture<BomComponent>;
  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = {
        selectedBom$: EMPTY,
        selectedProject$: of({}),
        bomUnloaded: () => {},
      };

      const toastServiceStub = MockService(ToastService, {
        error: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
        declarations: [
          BomComponent,
          MockComponent(NavigationBreadcrumbsComponent),
          MockComponent(BomItemGridComponent),
        ],
        providers: [
          { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ToastService, useFactory: () => toastServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(BomComponent);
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
      projectsFacade.selectedBom$ = of(<BomModel>{ name: 'bom-name-1' });

      fixture = TestBed.createComponent(BomComponent);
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
      projectsFacade.selectedBom$ = of({ id: 'bom-id-1', name: 'bom-name-1' } as BomModel);

      fixture = TestBed.createComponent(BomComponent);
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
      projectsFacade.selectedBom$ = of(<BomModel>{});

      fixture = TestBed.createComponent(BomComponent);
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

    it('should contain a link for the selected BOM that displays the BOM name with no route', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);
      projectsFacade.selectedBom$ = of({ name: 'selected-bom' } as BomModel);

      fixture = TestBed.createComponent(BomComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'selected-bom',
            path: null,
          },
        ])
      );
    });
  });

  describe('Create Orders Success', () => {
    it('should navigate to the orders page when create orders got success', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.projects') {
          return 'projects';
        } else if (key === 'procurementProjects.bomList') {
          return 'bom-list';
        }

        return <any>'';
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ name: 'test-project', id: '1' } as ProjectResponse);
      projectsFacade.selectedBom$ = of({ name: 'selected-bom', id: '1' } as BomModel);
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      fixture = TestBed.createComponent(BomComponent);
      fixture.detectChanges();
      const bomItemGridComponent = fixture.debugElement
        .query(By.directive(BomItemGridComponent))
        .injector.get(BomItemGridComponent);

      bomItemGridComponent.createOrdersSuccess.emit();

      expect(router.navigate).toHaveBeenCalledWith(['/orders'], {
        state: {
          breadCrumbs: [
            {
              name: 'projects',
              path: '/projects',
            },
            {
              name: 'test-project',
              path: '/projects/1',
            },
            {
              name: 'bom-list',
              path: '/bomlist',
            },
            {
              name: 'selected-bom',
              path: '/bom',
            },
          ],
        },
      });
    });
  });

  describe('Create Orders Failure', () => {
    it('should show red toast when create orders got failure', () => {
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
