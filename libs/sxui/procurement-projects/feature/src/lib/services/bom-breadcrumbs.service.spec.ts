import { TestBed } from '@angular/core/testing';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectInfo } from '@hcworkspace/sxui/orders/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { BomBreadcrumbsService } from './bom-breadcrumbs.service';

describe('BomBreadcrumbsService', () => {
  beforeEach(() => {
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedProject$: EMPTY,
      selectedBom$: EMPTY,
      bom$: EMPTY
    });

    const stateServiceStub = MockService(StateService, {
      projectInfo$: EMPTY
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomBreadcrumbsService,
        {
          provide: SxuiProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        {
          provide: StateService,
          useFactory: () => stateServiceStub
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
      projectsFacade.selectedBom$ = new BehaviorSubject({ id: '1', name: 'bom-name-1' } as BomModel).asObservable();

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

  describe('myOrdersBreadCrumbs$', () => {
    let emits;
    beforeEach(() => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.myOrders') {
          return 'My Orders';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.bom$ = new BehaviorSubject({
        id: 'bom-id-1',
        name: 'bom-name-1',
      } as BomModel).asObservable();

      const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
      bomBreadcrumbsService.myOrdersBreadCrumbs$.subscribe((breadcrumbs) => (emits = breadcrumbs));
    });

    it('should include myOrders link in the breadcrumb', () => {
      expect(emits[0]).toEqual({ id: 'myOrders', name: 'My Orders', path: '/orders/myorders' });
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
        } else if (key === 'procurementProjects.orders') {
          return 'Orders';
        }

        return '' as any;
      });
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const stateService = TestBed.inject(StateService);

      projectsFacade.bom$ = new BehaviorSubject({
        id: 'bom-id-1',
        name: 'bom-name-1',
      } as BomModel).asObservable();

      stateService.projectInfo$ = new BehaviorSubject({
        id: 'project-id-1',
        name: 'project-name-1'
      } as ProjectInfo).asObservable();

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
      expect(emits[2]).toEqual({ id: 'orderList', name: 'Orders', path: '/orders/orderlist' });
    });

    it('should include selected bom details link in the breadcrumb', () => {
      expect(emits[3]).toEqual({ id: 'bomName', name: 'bom-name-1', path: '/bom/bom-id-1' });
    });
  });
});
