import { waitForAsync, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SharedProjectsFeatureModule } from './shared-projects-feature.module';
import { CrudServiceStub, ModalUrlService } from '@hcworkspace/ecui/utils-common';
import {
  ProjectService,
  ProjectArchitectService,
  ProjectClientService,
} from '@hcworkspace/ecui/shared/projects/data-access';

describe('SharedProjectsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedProjectsFeatureModule],
    }).compileComponents();
  });

  describe('constructor', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(new SharedProjectsFeatureModule(new ModalUrlService())).toBeDefined();
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});

// Use instances
export class ProjectServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: ProjectService, useFactory: () => new ProjectServiceStub() };
  }
  getDeleted() {
    return of([]);
  }
  getConfigAndProjects() {
    return of({ item1: { isDisabled: false }, item2: [] });
  }
  getThumbnail(id: string) {
    return of({ size: 0, type: 'image/png' });
  }
}
export class ProjectArchitectServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: ProjectArchitectService, useFactory: () => new ProjectArchitectServiceStub() };
  }
}
export class ProjectClientServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: ProjectClientService, useFactory: () => new ProjectClientServiceStub() };
  }
}
