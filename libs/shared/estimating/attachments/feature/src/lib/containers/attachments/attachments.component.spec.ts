import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LinkEstimateWithoutProjectComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { EmbedAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';
import { StateService } from '../../application-services/state.service';
import { AttachmentsConfig } from '../../config/attachments.config';
import { AttachmentsComponent, workspaceAPI } from './attachments.component';

describe('AttachmentsComponent', () => {
  let fixture: ComponentFixture<AttachmentsComponent>;
  let component: AttachmentsComponent;
  let stateService: StateService;
  let estimatesFacadeStub: EstimatesFacade;
  let trimbleWorkspaceAPI: WorkspaceAPI;
  let workspaceAPIConnectSpy: jasmine.Spy;

  beforeEach(() => {
    const attachmentsConfigStub: AttachmentsConfig = {
      trimbleConnectEnvironment: 'stage',
    };

    const embedAPI: EmbedAPI = {
      setTokens: jasmine.createSpy('TrimbleWorkspaceAPI.embed.setTokens').and.returnValue(Promise.resolve(true)),
      initFileExplorer: jasmine
        .createSpy('TrimbleWorkspaceAPI.embed.initFileExplorer')
        .and.returnValue(Promise.resolve(true)),
      initProjectList: jasmine.createSpy('TrimbleWorkspaceAPI.embed.initProjectList'),
      configFileExplorer: jasmine
        .createSpy('TrimbleWorkspaceAPI.embed.configFileExplorer')
        .and.returnValue(Promise.resolve(true)),
      init3DViewer: jasmine.createSpy('TrimbleWorkspaceAPI.embed.init3DViewer').and.returnValue(Promise.resolve(true)),
    };

    trimbleWorkspaceAPI = { embed: embedAPI } as WorkspaceAPI;

    workspaceAPIConnectSpy = spyOn(workspaceAPI, 'connect').and.callFake(() => {
      return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
    });

    stateService = MockService(StateService, {
      accessToken$: of('testToken'),
      connectProject$: of({ id: 'connectProjectId', name: 'connectProjectName', rootId: 'connectProjectRootId' }),
    });
    spyOnAllFunctions(stateService);

    estimatesFacadeStub = MockService(EstimatesFacade, {
      selectedEstimate$: of(undefined),
    });

    TestBed.configureTestingModule({
      declarations: [AttachmentsComponent, MockComponent(LinkEstimateWithoutProjectComponent)],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: AttachmentsConfig, useValue: attachmentsConfigStub },
        { provide: EstimatesFacade, useValue: estimatesFacadeStub },
      ],
    }).compileComponents();
  });

  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(AttachmentsComponent);
    component = fixture.componentInstance;

    spyOn(component.retryRunner, 'retry');
    spyOn(component.retryRunner, 'reset');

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

  describe('Trimble WorkspaceAPI', () => {
    it('should set token and initialize file explorer', fakeAsync(() => {
      createComponent();

      tick();

      expect(workspaceAPI.connect).toHaveBeenCalled();
      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
        projectId: 'connectProjectId',
        folderId: 'connectProjectRootId',
      });
    }));

    it('should process event callback', () => {
      createComponent(false);

      const messageControllerSpy = spyOn(component, 'messageController');

      fixture.detectChanges();

      const connectArgs = workspaceAPIConnectSpy.calls.mostRecent().args;

      connectArgs[1]();

      expect(messageControllerSpy).toHaveBeenCalled();
    });

    it('should retry connection on failure',fakeAsync(() => {
      workspaceAPIConnectSpy.and.returnValue(Promise.reject());
      createComponent();

      tick();

      expect(workspaceAPI.connect).toHaveBeenCalled();
      expect(component.retryRunner.retry).toHaveBeenCalled();

      workspaceAPIConnectSpy.and.returnValue(Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI));
      (component.retryRunner.retry as jasmine.Spy).calls.mostRecent().args[0]();

      tick();

      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
        projectId: 'connectProjectId',
        folderId: 'connectProjectRootId',
      });
      expect(component.retryRunner.reset).toHaveBeenCalled();
    }));

    it('should not retry connection on failure if connectProject is a project with no access', fakeAsync(() => {
      const connectProject = { id: 'idProject', name: undefined, rootId: undefined, access: 'NO_ACCESS' } as ProjectResponse;
      stateService.connectProject$ = of(connectProject);
      trimbleWorkspaceAPI.embed.initFileExplorer = jasmine.createSpy().and.rejectWith(false);
      
      createComponent();

      tick();

      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalled();
      expect(component.retryRunner.reset).toHaveBeenCalled();
    }));

    it('should retry connection on failure if connectProject is a project with access', fakeAsync(() => {
      const connectProject = { id: 'idProject', name: '', rootId: '', access: 'FULL_ACCESS' } as ProjectResponse;
      stateService.connectProject$ = of(connectProject);
      trimbleWorkspaceAPI.embed.initFileExplorer = jasmine.createSpy().and.rejectWith(false);

      createComponent();

      tick();

      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalled();
      expect(component.retryRunner.retry).toHaveBeenCalled();
      expect(component.retryRunner.reset).toHaveBeenCalledTimes(0);
    }));

    [null, undefined, {}, { data: undefined }, { data: { action: 'TEST_EVENT' } }].forEach((event) => {
      it('should not open a new tab if fms event is not file.selected', () => {
        const openSpy = spyOn(window, 'open');

        createComponent();

        component.messageController(event);

        expect(openSpy).not.toHaveBeenCalled();
      });
    });

    it('should  open a new tab if fms event is file.selected', () => {
      const openSpy = spyOn(window, 'open');

      createComponent();

      component.messageController({ action: 'file.selected', data: [{ link: 'testUrl' }] });

      expect(openSpy).toHaveBeenCalledWith('testUrl', '_blank');
    });
  });

  describe('estimateRequiresProject$', () => {
    it('should set value to true when selectedEstimate$ does not have a project associated', (done) => {
      const estimate: Estimate = <any>{
        id: 'id',
        name: 'name',
        projectId: NO_PROJECT,
      };

      estimatesFacadeStub.selectedEstimate$ = of(estimate);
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

      estimatesFacadeStub.selectedEstimate$ = of(estimate);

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

        estimatesFacadeStub.selectedEstimate$ = of(estimate);

        createComponent();

        component.estimateRequiresProject$.subscribe((estimateRequiresProject) => {
          expect(estimateRequiresProject).toBeTrue();
          done();
        });
      });
    });

    it('should update value after selecting or creating a project and initialize file explorer', fakeAsync(async () => {
      const connectProject$ = new BehaviorSubject({ id: NO_PROJECT, name: '', rootId: '' } as ProjectResponse);
      stateService.connectProject$ = connectProject$;

      const selectedEstimate$ = new BehaviorSubject({
        id: 'id',
        name: 'name',
      } as Estimate);
      estimatesFacadeStub.selectedEstimate$ = selectedEstimate$;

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

      tick();

      expect(workspaceAPI.connect).toHaveBeenCalled();
      expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
      expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
        projectId: 'connectProjectId',
        folderId: 'connectProjectRootId',
      });
    }));
  });
});
