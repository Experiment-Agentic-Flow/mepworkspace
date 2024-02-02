import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { EmbedAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';
import { StateService } from '../../application-services/state.service';
import { AttachmentsConfig } from '../../config/attachments.config';
import { AttachmentsComponent, workspaceAPI } from './attachments.component';
import { LinkEstimateWithoutProjectComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { hot } from 'jasmine-marbles';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('AttachmentsComponent', () => {
  let fixture: ComponentFixture<AttachmentsComponent>;
  let component: AttachmentsComponent;
  let stateService: StateService;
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

    TestBed.configureTestingModule({
      declarations: [AttachmentsComponent, MockComponent(LinkEstimateWithoutProjectComponent)],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: AttachmentsConfig, useValue: attachmentsConfigStub },
      ],
    }).compileComponents();
  });

  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(AttachmentsComponent);
    component = fixture.componentInstance;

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

  it('should set token and initialize file explorer on Trimble WorkspaceAPI', fakeAsync(() => {
    createComponent();

    tick();

    expect(workspaceAPI.connect).toHaveBeenCalled();
    expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken' });
    expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
      projectId: 'connectProjectId',
      folderId: 'connectProjectRootId',
    });
  }));

  it('should process Trimble WorkspaceAPI event callback', () => {
    createComponent(false);

    const messageControllerSpy = spyOn(component, 'messageController');

    fixture.detectChanges();

    const connectArgs = workspaceAPIConnectSpy.calls.mostRecent().args;

    connectArgs[1]();

    expect(messageControllerSpy).toHaveBeenCalled();
  });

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

  describe('projectIsSet$', () => {
    it('should set value to true when connectProject$ emits a valid project', (done) => {
      stateService.connectProject$ = of({
        id: 'connectProjectId',
        name: 'connectProjectName',
        rootId: 'connectProjectRootId',
      });

      createComponent();

      component.projectIsSet$.subscribe((isSet) => {
        expect(isSet).toBeTrue();
        done();
      });
    });

    it('should set value to false when connectProject$ emits a project without id', (done) => {
      stateService.connectProject$ = of({ id: NO_PROJECT, name: '', rootId: '' });

      createComponent();

      component.projectIsSet$.subscribe((isSet) => {
        expect(isSet).toBeFalse();
        done();
      });
    });

    [null, undefined].forEach((testCase) => {
      it(`should set value to false when connectProject$ emits ${testCase} value`, (done) => {
        stateService.connectProject$ = of(testCase);

        createComponent();

        component.projectIsSet$.subscribe((isSet) => {
          expect(isSet).toBeFalse();
          done();
        });
      });
    });

    it('should update value after selecting or creating a project and initialize file explorer', fakeAsync(async () => {
      const connectProject$ = new BehaviorSubject({ id: NO_PROJECT, name: '', rootId: '' } as ProjectResponse);
      stateService.connectProject$ = connectProject$;

      createComponent();

      {
        const result = await firstValueFrom(component.projectIsSet$);
        expect(result).toBeFalse();
      }

      connectProject$.next({
        id: 'connectProjectId',
        name: 'connectProjectName',
        rootId: 'connectProjectRootId',
      } as ProjectResponse);
      {
        const result = await firstValueFrom(component.projectIsSet$);
        expect(result).toBeTrue();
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
