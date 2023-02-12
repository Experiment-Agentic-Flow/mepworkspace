import { TestBed } from '@angular/core/testing';

import { AssembliesResolver } from '../assemblies.resolver';

describe('AssembliesResolver', () => {
  let resolver: AssembliesResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    resolver = TestBed.inject(AssembliesResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });
});
