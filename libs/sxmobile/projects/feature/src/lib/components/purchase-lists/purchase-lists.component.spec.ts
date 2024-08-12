import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PurchaseListsComponent } from './purchase-lists.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY, of } from 'rxjs';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { By } from '@angular/platform-browser';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { ProjectDetailsComponent } from '../project-details/project-details.component';
import { PurchaseListItemComponent } from '../purchase-list-item/purchase-list-item.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from "@angular/router";
import { PurchaseList } from "../../../../../model/src/lib/models/purchase-list";

describe('PurchaseListsComponent', () => {
  let component: PurchaseListsComponent;
  let fixture: ComponentFixture<PurchaseListsComponent>;
  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    projectBreadcrumbs$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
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
        PurchaseListsComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(ProjectDetailsComponent),
        MockComponent(PurchaseListItemComponent),
      ],
      providers: [{ provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should add breadcrumb to state', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      jest.spyOn(projectsFacade, 'setProjectBreadcrumbs');

      fixture = TestBed.createComponent(PurchaseListsComponent);

      fixture.detectChanges();

      expect(projectsFacade.setProjectBreadcrumbs).toHaveBeenCalled();
    });

    it('should set this.breadCrumbs$', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.projectBreadcrumbs$ = of([
        {
          id: 'projects',
          name: 'Projects',
          path: Urls.projects,
        },
        {
          id: 'projectName',
          name: 'Westminster Building',
          path: `${Urls.projects}/1`,
        },
      ]);

      fixture = TestBed.createComponent(PurchaseListsComponent);

      fixture.detectChanges();

      const breadCrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);

      expect(breadCrumbComponent.breadcrumbList.length).toEqual(2);
    });
  });

  describe('onItemSelected', () => {
    it('should change breadcrumbs when ', () => {
      fixture = TestBed.createComponent(PurchaseListsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');

      fixture.componentInstance.onItemSelected(2);

      expect(projectsFacade.projectBreadcrumbsChanged).toHaveBeenCalled();
    });
  });

  it('should navigate to selected purchase list', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

    component.handlePurchaseItemClick({ id: 'id' } as PurchaseList);

    expect(routerSpy).toHaveBeenCalledWith(['/purchaselist/id']);
  });
});
