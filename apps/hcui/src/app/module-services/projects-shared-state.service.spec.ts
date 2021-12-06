/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { ProjectsSharedFeatureStateService } from './projects-shared-state.service';

describe('Service: ProjectsSharedStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsSharedFeatureStateService]
    });
  });

  it('should ...', inject([ProjectsSharedFeatureStateService], (service: ProjectsSharedFeatureStateService) => {
    expect(service).toBeTruthy();
  }));
});
