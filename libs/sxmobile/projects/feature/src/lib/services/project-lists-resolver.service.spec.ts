import { TestBed } from '@angular/core/testing';

import { ProjectListsResolverService } from './project-lists-resolver.service';

describe('ProjectListsResolverService', () => {
  let service: ProjectListsResolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProjectListsResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
