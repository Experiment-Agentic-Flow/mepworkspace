import { waitForAsync, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TwineuiProjectsFeatureModule } from './twineui-projects-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { CurdServiceStub } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import {
  ProjectService,
  ProjectArchitectService,
  ProjectClientService
} from '@hcworkspace/ecui/projects/data-access';

describe('TwineuiProjectsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiProjectsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiProjectsFeatureModule(new ModalUrlService())).toBeDefined();
  });
});

// Use instances
export class ProjectServiceStub extends CurdServiceStub {
  static provide() { return { provide: ProjectService, useFactory: () => new ProjectServiceStub() } }
  getDeleted() { return of([]) }
  getConfigAndProjects() { return of({item1: {isDisabled: false}, item2: []}) }
  getThumbnail(id: string) { return of({size: 0, type: 'image/png'}) }
}
export class ProjectArchitectServiceStub extends CurdServiceStub {
  static provide() { return { provide: ProjectArchitectService, useFactory: () => new ProjectArchitectServiceStub() } }
}
export class ProjectClientServiceStub extends CurdServiceStub {
  static provide() { return { provide: ProjectClientService, useFactory: () => new ProjectClientServiceStub() } }
}