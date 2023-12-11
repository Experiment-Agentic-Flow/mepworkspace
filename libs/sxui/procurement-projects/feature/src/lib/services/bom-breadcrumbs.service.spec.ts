import { TestBed } from '@angular/core/testing';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { BomBreadcrumbsService } from './bom-breadcrumbs.service';

describe('BomBreadcrumbsService', () => {
  beforeEach(() => {
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedProject$: EMPTY,
      selectedBom$: EMPTY,
      bom$: EMPTY
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        BomBreadcrumbsService,
        {
          provide: SxuiProjectsFacade,
          useFactory: () => projectsFacadeStub,
        }
      ],
    });
  });

  describe('projectBreadCrumbs$', () => {
    let emits;
    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.projects') {
          return 'projects';
        } else if (key === 'procurementProjects.bomList') {
          return 'bomList';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = new BehaviorSubject({
        id: 'project-id-1',
        name: 'project-name-1',
      } as ProjectResponse).asObservable();
      projectsFacade.bom$ = new BehaviorSubject({ id: '1', name: 'bom-name-1' } as BomModel).asObservable();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.projectBreadCrumbs$.subscribe((breadcrumbs) => (emits = breadcrumbs));
    });

    it('should include projects link in the breadcrumb', () => {
      expect(emits[0]).toEqual({ id: 'projects', name: 'projects', path: '/projects' });
    });

    it('should include selected project details link in the breadcrumb', () => {
      expect(emits[1]).toEqual({ id: 'projectName', name: 'project-name-1', path: '/projects/project-id-1' });
    });

    it('should include bom list link in the breadcrumb', () => {
      expect(emits[2]).toEqual({ id: 'bomList', name: 'bomList', path: '/bomlist' });
    });

    it('should include selected bom details link in the breadcrumb', () => {
      expect(emits[3]).toEqual({ id: 'bomName', name: 'bom-name-1', path: '/bom/1' });
    });
  });

  describe('myBomsBreadCrumbs$', () => {
    let emits: any[];

    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.myBoms') {
          return 'My Boms';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.bom$ = new BehaviorSubject({
        id: 'bom-id-1',
        name: 'bom-name-1',
      } as BomModel).asObservable();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.myBomsBreadCrumbs$.subscribe((breadcrumbs) => (emits = breadcrumbs));
    });

    it('should include myBoms link in the breadcrumb', () => {
      expect(emits[0]).toEqual({ id: 'myBoms', name: 'My Boms', path: '/myboms' });
    });

    it('should include bom name link in the breadcrumb', () => {
      expect(emits[1]).toEqual({ id: 'bomName', name: 'bom-name-1', path: '/bom/bom-id-1' });
    });
  });

  describe('searchBreadCrumbs$', () => {
    let emits: any[];

    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.search') {
          return 'Search';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.bom$ = new BehaviorSubject({
        id: 'bom-id-1',
        name: 'bom-name-1',
      } as BomModel).asObservable();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.searchBreadCrumbs$.subscribe((breadcrumbs) => (emits = breadcrumbs));
    });

    it('should include search link in the breadcrumb', () => {
      expect(emits[0]).toEqual({ id: 'search', name: 'Search', path: '/search' });
    });

    it('should include bom name link in the breadcrumb', () => {
      expect(emits[1]).toEqual({ id: 'bomName', name: 'bom-name-1', path: '/bom/bom-id-1' });
    });
  });

  describe('myQuotesAndOrdersBreadCrumbs$', () => {
    let emits;
    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.myQuotesAndOrders') {
          return 'My Quotes & Orders';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.bom$ = new BehaviorSubject({
        id: 'bom-id-1',
        name: 'bom-name-1',
      } as BomModel).asObservable();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.myQuotesAndOrdersBreadCrumbs$.subscribe((breadcrumbs) => (emits = breadcrumbs));
    });

    it('should include myQuotesAndOrders link in the breadcrumb', () => {
      expect(emits[0]).toEqual({ id: 'myQuotesAndOrders', name: 'My Quotes & Orders', path: '/orders/myquotesandorders' });
    });

    it('should include bom details link in the breadcrumb', () => {
      expect(emits[1]).toEqual({ id: 'bomName', name: 'bom-name-1', path: '/bom/bom-id-1' });
    });
  });

  describe('orderListBreadCrumbs$', () => {
    let emits;
    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.projects') {
          return 'Projects';
        } else if (key === 'procurementProjects.quotesAndOrders') {
          return 'Orders';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      projectsFacade.bom$ = new BehaviorSubject({
        id: 'bom-id-1',
        name: 'bom-name-1',
      } as BomModel).asObservable();

      projectsFacade.selectedProject$ = new BehaviorSubject({
        id: 'project-id-1',
        name: 'project-name-1'
      } as ProjectResponse).asObservable();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.orderListBreadCrumbs$.subscribe((breadcrumbs) => (emits = breadcrumbs));
    });

    it('should include projects link in the breadcrumb', () => {
      expect(emits[0]).toEqual({ id: 'projects', name: 'Projects', path: '/projects' });
    });

    it('should include selected project details link in the breadcrumb', () => {
      expect(emits[1]).toEqual({ id: 'projectName', name: 'project-name-1', path: '/projects/project-id-1' });
    });

    it('should include order list link in the breadcrumb', () => {
      expect(emits[2]).toEqual({ id: 'orderList', name: 'Orders', path: '/orders/quoteandorderlist' });
    });

    it('should include selected bom details link in the breadcrumb', () => {
      expect(emits[3]).toEqual({ id: 'bomName', name: 'bom-name-1', path: '/bom/bom-id-1' });
    });
  });
});
