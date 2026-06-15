import { TestBed } from '@angular/core/testing';
import { describe, expect, it, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { WpFormProjectComponent } from './form-project.component';

describe('WpFormProjectComponent', () => {
  it('should create', () => {
    const projectsServiceMock = MockService(ProjectsService, {
      searchProjects: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: ProjectsService, useValue: projectsServiceMock }],
    });

    const subject = TestBed.runInInjectionContext(() => new WpFormProjectComponent());
    expect(subject).toBeTruthy();
  });
});
