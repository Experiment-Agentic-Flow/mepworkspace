import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LinkEstimateWithoutProjectComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { EmbedAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';
import { AttachmentsConfig } from '../../config/attachments.config';
import { AttachmentsComponent, workspaceAPI } from './attachments.component';

describe('AttachmentsComponent', () => {
  let fixture: ComponentFixture<AttachmentsComponent>;
  let component: AttachmentsComponent;
  let authenticateApi: AuthenticateApi;
  let projectsApi: ProjectsApi;
  let estimatesApiStub: EstimatesApi;
  let trimbleWorkspaceAPI: WorkspaceAPI;
  let workspaceAPIConnectSpy: jest.SpyInstance;
  let openSpy: jest.SpyInstance;

  beforeEach(() => {
    const attachmentsConfigStub: AttachmentsConfig = {
      trimbleConnectEnvironment: 'stage',
    };

    const embedAPI: EmbedAPI = {
      setTokens: jest.fn(() => Promise.resolve(true)).mockName('TrimbleWorkspaceAPI.embed.setTokens'),
      initFileExplorer: jest.fn(() => Promise.resolve(true)).mockName('TrimbleWorkspaceAPI.embed.initFileExplorer'),
      initProjectList: jest.fn().mockName('TrimbleWorkspaceAPI.embed.initProjectList'),
      configFileExplorer: jest.fn(() => Promise.resolve(true)).mockName('TrimbleWorkspaceAPI.embed.configFileExplorer'),
      init3DViewer: jest.fn(() => Promise.resolve(true)).mockName('TrimbleWorkspaceAPI.embed.init3DViewer'),
    };

    trimbleWorkspaceAPI = { embed: embedAPI } as WorkspaceAPI;

    workspaceAPIConnectSpy = jest.spyOn(workspaceAPI, 'connect').mockImplementation(() => {
      return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
    });

    authenticateApi = MockService(AuthenticateApi, {
      accessToken$: of('testToken'),
    });

    projectsApi = MockService(ProjectsApi, {
      selectedProject$: of({ id: 'connectProjectId', name: 'connectProjectName', rootId: 'connectProjectRootId' }),
    });

    estimatesApiStub = MockService(EstimatesApi, {
      selectedEstimate$: of(undefined),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AttachmentsComponent, MockComponent(LinkEstimateWithoutProjectComponent)],
      providers: [
        { provide: AttachmentsConfig, useValue: attachmentsConfigStub },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: EstimatesApi, useValue: estimatesApiStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(AttachmentsComponent);
    component = fixture.componentInstance;

    jest.spyOn(component.retryRunner, 'retry').mockImplementation();
    jest.spyOn(component.retryRunner, 'reset').mockImplementation();

    if (detectChanges) {
      fixture.detectChanges();
    }
  }
  it('should create', () => {
    const config = TestBed.inject(AttachmentsConfig);
    config.trimbleConnectEnvironment = 'prod';

    createComponent();

    expect(component).toBeTruthy();
  });

  beforeAll(() => {
    openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    jest.useFakeTimers();
  });

  afterAll(() => {
    openSpy.mockRestore();
    jest.useRealTimers();
  });

  describe('Trimble WorkspaceAPI', () => {
    it('should set token and initialize file explorer', async () => {
      createComponent();

      await jest.runAllTimersAsync();

      expect(workspaceAPI.connect).toHaveBeenCalled();
      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
        projectId: 'connectProjectId',
        folderId: 'connectProjectRootId',
      });
    });

    it('should process event callback', () => {
      createComponent(false);

      const messageControllerSpy = jest.spyOn(component, 'messageController');

      fixture.detectChanges();

      const connectArgs = workspaceAPIConnectSpy.mock.lastCall;

      connectArgs[1]();

      expect(messageControllerSpy).toHaveBeenCalled();
    });

    it('should retry connection on failure', async () => {
      workspaceAPIConnectSpy.mockReturnValue(Promise.reject());
      createComponent();

      await jest.runAllTimersAsync();

      expect(workspaceAPI.connect).toHaveBeenCalled();
      expect(component.retryRunner.retry).toHaveBeenCalled();

      workspaceAPIConnectSpy.mockReturnValue(Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI));
      (component.retryRunner.retry as jest.Mock).mock.lastCall[0]();

      await jest.runAllTimersAsync();

      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
        projectId: 'connectProjectId',
        folderId: 'connectProjectRootId',
      });
      expect(component.retryRunner.reset).toHaveBeenCalled();
    });

    it('should not retry connection on failure if connectProject is a project with no access', async () => {
      const connectProject = {
        id: 'idProject',
        name: undefined,
        rootId: undefined,
        access: 'NO_ACCESS',
      } as ProjectResponse;
      projectsApi.selectedProject$ = of(connectProject);
      trimbleWorkspaceAPI.embed.initFileExplorer = jest.fn().mockRejectedValue(false);

      createComponent();

      await jest.runAllTimersAsync();

      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalled();
      expect(component.retryRunner.reset).toHaveBeenCalled();
    });

    it('should retry connection on failure if connectProject is a project with access', async () => {
      const connectProject = { id: 'idProject', name: '', rootId: '', access: 'FULL_ACCESS' } as ProjectResponse;
      projectsApi.selectedProject$ = of(connectProject);
      trimbleWorkspaceAPI.embed.initFileExplorer = jest.fn().mockRejectedValue(false);

      createComponent();

      await jest.runAllTimersAsync();

      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalled();
      expect(component.retryRunner.retry).toHaveBeenCalled();
      expect(component.retryRunner.reset).toHaveBeenCalledTimes(0);
    });

    [null, undefined, {}, { data: undefined }, { data: { action: 'TEST_EVENT' } }].forEach((event) => {
      it('should not open a new tab if fms event is not file.selected', () => {
        const openSpy = jest.spyOn(window, 'open');

        createComponent();

        component.messageController(event);

        expect(openSpy).not.toHaveBeenCalled();
      });
    });

    it('should  open a new tab if fms event is file.selected', () => {
      const openSpy = jest.spyOn(window, 'open');

      createComponent();

      component.messageController({ action: 'file.selected', data: [{ link: 'testUrl' }] });

      expect(openSpy).toHaveBeenCalledWith('testUrl&isEmbedded=false', '_blank');
    });
  });

  describe('estimateRequiresProject$', () => {
    it('should set value to true when selectedEstimate$ does not have a project associated', (done) => {
      const estimate: Estimate = <any>{
        id: 'id',
        name: 'name',
        projectId: NO_PROJECT,
      };

      estimatesApiStub.selectedEstimate$ = of(estimate);
      createComponent();

      component.estimateRequiresProject$.subscribe((estimateRequiresProject) => {
        expect(estimateRequiresProject).toBeTrue();
        done();
      });
    });

    it('should set value to false when selectedEstimate$ has a project associated', (done) => {
      const estimate: Estimate = <any>{
        id: 'id',
        name: 'name',
        projectId: 'projectId',
      };

      estimatesApiStub.selectedEstimate$ = of(estimate);

      createComponent();

      component.estimateRequiresProject$.subscribe((estimateRequiresProject) => {
        expect(estimateRequiresProject).toBeFalse();
        done();
      });
    });

    [null, undefined].forEach((testCase) => {
      it(`should set value to true when selectedEstimate$ emits ${testCase} value`, (done) => {
        const estimate: Estimate = <any>{
          id: 'id',
          name: 'name',
          projectId: testCase,
        };

        estimatesApiStub.selectedEstimate$ = of(estimate);

        createComponent();

        component.estimateRequiresProject$.subscribe((estimateRequiresProject) => {
          expect(estimateRequiresProject).toBeTrue();
          done();
        });
      });
    });

    it('should update value after selecting or creating a project and initialize file explorer', async () => {
      const connectProject$ = new BehaviorSubject({ id: NO_PROJECT, name: '', rootId: '' } as ProjectResponse);
      projectsApi.selectedProject$ = connectProject$;

      const selectedEstimate$ = new BehaviorSubject({
        id: 'id',
        name: 'name',
      } as Estimate);
      estimatesApiStub.selectedEstimate$ = selectedEstimate$;

      createComponent();

      {
        const result = await firstValueFrom(component.estimateRequiresProject$);
        expect(result).toBeTrue();
      }

      connectProject$.next({
        id: 'connectProjectId',
        name: 'connectProjectName',
        rootId: 'connectProjectRootId',
      } as ProjectResponse);
      selectedEstimate$.next({
        id: 'id',
        name: 'name',
        projectId: 'connectProjectId',
      } as Estimate);
      {
        const result = await firstValueFrom(component.estimateRequiresProject$);
        expect(result).toBeFalse();
      }

      await jest.runAllTimersAsync();

      expect(workspaceAPI.connect).toHaveBeenCalled();
      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
        projectId: 'connectProjectId',
        folderId: 'connectProjectRootId',
      });
    });
  });
});
