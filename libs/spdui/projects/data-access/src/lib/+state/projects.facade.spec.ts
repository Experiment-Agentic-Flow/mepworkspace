import { TestBed } from '@angular/core/testing';
import { ProjectsActions, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;
  let projectsService: ProjectsService;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);

    TestBed.configureTestingModule({
      providers: [
        SharedProjectsDesktopUiProjectsFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });

  describe('getProject', () => {
    it('should dispatch an action to getProject', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      subject.getProject('projectId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject('projectId'));
    });
  });

  describe('setSelectedProjectEvent', () => {
    it('should dispatch an action to setSelectedProjectEvent', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      subject.setSelectedProjectEvent({ event: 'OnTest', projectId: 'projectId' });

      // TODO: .toHaveBeenCalledWith() ?
      expect(storeMock.dispatch).toHaveBeenCalled();
    });
  });

  describe('setCustomersDirectConnectLicenseId', () => {
    it('should dispatch an action to setCustomersDirectConnectLicenseId', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      subject.setCustomersDirectConnectLicenseId('mockLicenseId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId: 'mockLicenseId' })
      );
    });
  });
});
