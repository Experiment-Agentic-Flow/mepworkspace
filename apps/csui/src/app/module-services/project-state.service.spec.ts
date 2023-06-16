/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { ProjectsStateService } from './project-state.service';

describe('Service: ProjectState', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsStateService]
    });
  });

  it('should ...', inject([ProjectsStateService], (service: ProjectsStateService) => {
    expect(service).toBeTruthy();
  }));
});
