import { id } from './../../../../../libs/teklamep/shared/content-service/src/lib/services/content-service-attributes';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { OrdersStateService } from './orders-state.service';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

describe('Service: OrdersStateService', () => {
  beforeEach(() => {
    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
      selectedProject$: EMPTY
    });

    TestBed.configureTestingModule({
      providers: [
        OrdersStateService,
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub }
       ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(OrdersStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedProjectId$', () => {
    it('should provide the selectedProjectId$', () => {
      const projectId = '1' ;
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);

      projectsFacadeStub.selectedProjectId$ = of(projectId);

      const emits = [];
      const subject = TestBed.inject(OrdersStateService);

      subject.selectedProjectId$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(projectId);
    });

    it('should provide undefinde selectedProjectId$ when selectedProjectId is undefinde', () => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      projectsFacadeStub.selectedProjectId$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersStateService);

      subject.selectedProjectId$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(null);
    });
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
});
