import { TestBed } from '@angular/core/testing';

import { AssemblyBuilderGuard } from '../services/assembly-builder.guard';

describe('AssemblyBuilderGuard', () => {
  let guard: AssemblyBuilderGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(AssemblyBuilderGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
