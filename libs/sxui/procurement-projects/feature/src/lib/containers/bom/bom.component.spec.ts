import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';
import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { RouterTestingModule } from '@angular/router/testing';
import { BomComponent } from './bom.component';
import { BomItemGridComponent } from '../../components/bom-item-grid/bom-item-grid.component';

describe('BomComponent', () => {
  let component: BomComponent;
  let fixture: ComponentFixture<BomComponent>;
  const projectsFacadeStub = {
    selectedProject$: of({}),
    selectedBom$: of({}),
    bomUnloaded: () => {}
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
      declarations: [
        BomComponent,
        MockComponent(NavigationBreadcrumbsComponent),
        MockComponent(BomItemGridComponent),
      ],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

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
      projectsFacade.selectedProject$ = of({ } as ProjectResponse);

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

    it('should contain a link for the the selected BOM that displays the BOM name with no route', () => {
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

  describe('Bom Item Grid', () => {
    it('should configure the item grid with the currently selected BOM', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({} as ProjectResponse);
      projectsFacade.selectedBom$ = of({ id: 'selected-bom-id' } as BomModel);

      fixture = TestBed.createComponent(BomComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const itemGrid = fixture.debugElement
        .query(By.directive(BomItemGridComponent))
        .injector.get(BomItemGridComponent);

      expect(itemGrid.bomId).toEqual('selected-bom-id');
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
