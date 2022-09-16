import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { OrdersStateService } from './orders-state.service';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

describe('Service: OrdersStateService', () => {
  beforeEach(() => {
    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
      selectedProject$: EMPTY
    });

    const licenseFacadeStub = <any> {
      featureFlagData$: of({SX_DEV_SendERP:true}),
    };

    TestBed.configureTestingModule({
      providers: [
        OrdersStateService,
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
       ]
    });
    // ordersStateService = TestBed.inject(OrdersStateService);
  });

  it('should be created', () => {
    const subject = TestBed.inject(OrdersStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedProject$', () => {
    it('should provide the selectedProject$', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      const project = <ProjectResponse>{ id: '1', name: 'project-test' };

      projectsFacadeStub.selectedProject$ = of(project);

      const emits = [];
      const subject = TestBed.inject(OrdersStateService);

      subject.selectedProject$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(project);
    });

    it('should provide undefined selectedProject$ when selectedProject is undefined', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProject$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersStateService);

      subject.selectedProject$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });

  describe('isSendToERPEnabled$', () => {
    it('isSendToERPEnabled$ should return whether the current user has the SX_DEV_SendERP feature flag', () => {
     const ordersStateService = TestBed.inject(OrdersStateService);
      const licenseFacadeStub = TestBed.inject(LicenseFacade);
      licenseFacadeStub.featureFlagData$ =  of(<any>{SX_DEV_SendERP: true});
      ordersStateService.isSendToERPEnabled$.subscribe((data)=>{
        expect(data).toBeTruthy();
      })

    });

  });
});
