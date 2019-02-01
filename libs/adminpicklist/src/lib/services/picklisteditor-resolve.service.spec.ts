import { TestBed, inject } from '@angular/core/testing';

import { PicklistEditorResolverService } from './picklisteditor-resolve.service';

describe('PicklisteditorResolve.ServiceService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PicklistEditorResolverService]
    });
  });

  it('should be created', inject([PicklistEditorResolverService], (service: PicklistEditorResolverService) => {
    expect(service).toBeTruthy();
  }));
});
