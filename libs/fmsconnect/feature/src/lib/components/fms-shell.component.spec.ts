
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FmsComponent, workspaceAPI } from './fms-shell.component';
import { FmsEnvironmentsConfig } from '../config/fms-environments.config';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EmbedAPI, WorkspaceAPI } from 'trimble-connect-workspace-api';


describe('FmsComponent', () => {
    let fixture: ComponentFixture<FmsComponent>;
    let component: FmsComponent;
    let stateService: StateService;
    let trimbleWorkspaceAPI: WorkspaceAPI;
    let workspaceAPIConnectSpy: jasmine.Spy;
    let workspaceAPIGetUrlSpy: jasmine.Spy;

  beforeEach(() => {
        const fmsEnvironmentConfig: FmsEnvironmentsConfig = {
            fmsConnectEnvironment: 'stage',
        };

        const embedAPI: EmbedAPI = {
            setTokens: jasmine.createSpy('TrimbleWorkspaceAPI.embed.setTokens').and.returnValue(Promise.resolve(true)),
            initFileExplorer: jasmine
              .createSpy('TrimbleWorkspaceAPI.embed.initFileExplorer')
              .and.returnValue(Promise.resolve(true)),
            initProjectList: jasmine.createSpy('TrimbleWorkspaceAPI.embed.initProjectList'),
          };
        
        trimbleWorkspaceAPI = { embed: embedAPI } as WorkspaceAPI;

        workspaceAPIConnectSpy = spyOn(workspaceAPI, 'connect').and.callFake(() => {
            return Promise.resolve<WorkspaceAPI>(trimbleWorkspaceAPI);
          });
        workspaceAPIGetUrlSpy = spyOn(workspaceAPI, 'getConnectEmbedUrl');

        stateService = MockService(StateService, {
            sessionToken$: of({
                uuid: '',
                expires: '',
                accessToken: 'testToken',
                name: '',
                email: '',
                roles: [],
                jwt: '',
            }),
            explorerConfig$: of({
                projectId:'testProject',
                folderId:'testFolder'
            })
        });
        spyOnAllFunctions(stateService);
        TestBed.configureTestingModule({
        declarations: [FmsComponent],
        providers: [
            { 
                provide: FmsEnvironmentsConfig, 
                useFactory: () => fmsEnvironmentConfig 
            },
            {
                provide: StateService,
                useValue: stateService
            },
        ],
        }).compileComponents();
    });
    
    function createComponent(detectChanges: boolean = true) {
        fixture = TestBed.createComponent(FmsComponent);
        component = fixture.componentInstance;

        if (detectChanges) {
            fixture.detectChanges();
        }
    };

    it('should create', () => {
        const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
        fmsEnvConfig.fmsConnectEnvironment = 'stage';
        createComponent();
        expect(component).toBeTruthy();
    });

    it('should call WorkspaceAPI.getConnectEmbedUrl', () => {
        const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
        fmsEnvConfig.fmsConnectEnvironment = 'stage';
        createComponent();
        expect(workspaceAPIGetUrlSpy).toHaveBeenCalled();
    });

    it('should NOT call WorkspaceAPI.getConnectEmbedUrl if accessToken is falsy', () => {
        const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
        fmsEnvConfig.fmsConnectEnvironment = 'stage';

        createComponent();
        expect(workspaceAPIGetUrlSpy).toHaveBeenCalled();
    });

    it('should set token and initialize file explorer on Trimble WorkspaceAPI', fakeAsync(() => {
        createComponent();
    
        tick();
    
        expect(workspaceAPI.connect).toHaveBeenCalled();
        expect(trimbleWorkspaceAPI.embed.setTokens).toHaveBeenCalledWith({ accessToken: 'testToken', refreshToken:'' });
        expect(trimbleWorkspaceAPI.embed.initFileExplorer).toHaveBeenCalledWith({
          projectId: 'testProject',
          folderId: 'testFolder',
        });
      }));

    it('should process Trimble WorkspaceAPI event callback', () => {
        createComponent(false);
    
        const eventHandlerSpy = spyOn(component, 'eventHandler');
    
        fixture.detectChanges();
    
        const connectArgs = workspaceAPIConnectSpy.calls.mostRecent().args;
    
        connectArgs[1]();
    
        expect(eventHandlerSpy).toHaveBeenCalled();
      });
    
    it('should open a new window if fms event is file.selected', () => {
        const fixture = TestBed.createComponent(FmsComponent);
        const component = fixture.componentInstance;
        const openSpy = spyOn(window,'open');
        fixture.detectChanges();

        component.eventHandler({action: 'file.selected', data: [{link: 'testUrl'}]});

        expect(openSpy).toHaveBeenCalledWith('testUrl','_blank');
    });

    [null, undefined, {}, { data: undefined }, { data: { action: 'TEST_EVENT' } }].forEach((event) => {
        it('should not open a new window if fms event is not file.selected',()=>{
            const fixture = TestBed.createComponent(FmsComponent);
            const component = fixture.componentInstance;
            const openSpy = spyOn(window,'open');
            fixture.detectChanges();

            component.eventHandler({action: '', data: [{link: ''}]});

            expect(openSpy).not.toHaveBeenCalledWith();
        });
    });

    it('should get an Iframe', () => {
        const fixture = TestBed.createComponent(FmsComponent);
        const getIframeSpy = spyOn(document,'getElementById');
        fixture.detectChanges();

        expect(getIframeSpy).toHaveBeenCalledWith('explorerIframe');
    });
});

describe('FmsComponent', () => {
    let fixture: ComponentFixture<FmsComponent>;
    let component: FmsComponent;
    let stateService: StateService;
    let trimbleWorkspaceAPI: WorkspaceAPI;
    let workspaceAPIGetUrlSpy: jasmine.Spy;

  beforeEach(() => {
        const fmsEnvironmentConfig: FmsEnvironmentsConfig = {
            fmsConnectEnvironment: 'stage',
        };

        const embedAPI: EmbedAPI = {
            setTokens: jasmine.createSpy('TrimbleWorkspaceAPI.embed.setTokens').and.returnValue(Promise.resolve(true)),
            initFileExplorer: jasmine
              .createSpy('TrimbleWorkspaceAPI.embed.initFileExplorer')
              .and.returnValue(Promise.resolve(true)),
            initProjectList: jasmine.createSpy('TrimbleWorkspaceAPI.embed.initProjectList'),
          };
        
        trimbleWorkspaceAPI = { embed: embedAPI } as WorkspaceAPI;

        workspaceAPIGetUrlSpy = spyOn(workspaceAPI, 'getConnectEmbedUrl');

        stateService = MockService(StateService, {
            sessionToken$: of({
                uuid: '',
                expires: '',
                accessToken: '',
                name: '',
                email: '',
                roles: [],
                jwt: '',
            }),
            explorerConfig$: of({
                projectId:'testProject',
                folderId:'testFolder'
            })
        });
        spyOnAllFunctions(stateService);
        TestBed.configureTestingModule({
        declarations: [FmsComponent],
        providers: [
            { 
                provide: FmsEnvironmentsConfig, 
                useFactory: () => fmsEnvironmentConfig 
            },
            {
                provide: StateService,
                useValue: stateService
            },
        ],
        }).compileComponents();
    });
    
    function createComponent(detectChanges: boolean = true) {
        fixture = TestBed.createComponent(FmsComponent);
        component = fixture.componentInstance;

        if (detectChanges) {
            fixture.detectChanges();
        }
    };

    it('should NOT call WorkspaceAPI.getConnectEmbedUrl if accessToken is falsy', () => {
        const fmsEnvConfig = TestBed.inject(FmsEnvironmentsConfig);
        fmsEnvConfig.fmsConnectEnvironment = 'stage';
        createComponent();
        expect(workspaceAPIGetUrlSpy).not.toHaveBeenCalled();
    });
});