import { TestBed } from '@angular/core/testing';

import { NodeSolverService } from './nodesolver.service';

describe('NodeSolverService', () => {
  let service: NodeSolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NodeSolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
