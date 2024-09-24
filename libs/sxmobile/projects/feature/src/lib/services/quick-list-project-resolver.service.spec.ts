import { TestBed } from '@angular/core/testing';

import { QuickListProjectResolverService } from './quick-list-project-resolver.service';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { of, Subject } from 'rxjs';

describe('QuickListProjectResolverService', () => {
  let service: QuickListProjectResolverService;
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectListsServiceStub = {
    loadProjectByIdSuccess: () => {
      return of();
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        QuickListProjectResolverService,
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        { provide: ProjectsService, useFactory: () => projectListsServiceStub },
      ],
    });
    service = TestBed.inject(QuickListProjectResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
