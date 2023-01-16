import { TestBed } from '@angular/core/testing';

import { AssemblyLibrarySearchStateService } from './assembly-library-search-state.service';

describe('AssemblyLibrarySearchStateService', () => {
  let service: AssemblyLibrarySearchStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssemblyLibrarySearchStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
