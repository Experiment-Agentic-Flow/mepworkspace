import { TestBed } from '@angular/core/testing';

import { NodesolverService } from './nodesolver.service';

describe('NodesolverService', () => {
  let service: NodesolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NodesolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
