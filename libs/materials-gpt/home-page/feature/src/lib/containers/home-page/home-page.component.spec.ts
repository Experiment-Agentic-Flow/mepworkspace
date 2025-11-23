import { TestBed, ComponentFixture } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { BehaviorSubject } from 'rxjs';
import { HomePageComponent } from './home-page.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { ActivatedRoute } from '@angular/router';

const listenToChatUiMock = jest.fn().mockReturnValue(jest.fn());
jest.mock('@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript', () => ({
  listenToChatUi: (...args: any[]) => listenToChatUiMock(...args),
  ChatUiVariants: { Minimal: 'Minimal' },
  ContentVariants: { Chat: 'Chat' },
}));

class MepAuthenticateFacadeMock {
  sessionTokenSubject = new BehaviorSubject<SessionToken>({ accessToken: '' } as SessionToken);
  sessionToken$ = this.sessionTokenSubject.asObservable();
  userName$ = new BehaviorSubject<string>('Test User').asObservable();
}

describe('HomePageComponent', () => {
  let fixture: ComponentFixture<HomePageComponent>;
  let component: HomePageComponent;
  let sanitizer: DomSanitizer;
  let sanitizerSpy: jest.SpyInstance;
  let authFacadeMock: MepAuthenticateFacadeMock;
  let sidebarFacade: any;
  let toggleSidebarSubject: import('rxjs').Subject<boolean>;

  beforeEach(async () => {
    const { Subject } = await import('rxjs');
    toggleSidebarSubject = new Subject<boolean>();
    sidebarFacade = {
      toggleSidebar$: toggleSidebarSubject.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [
        { provide: MepAuthenticateFacade, useClass: MepAuthenticateFacadeMock },
        { provide: SidebarFacade, useValue: sidebarFacade },
        { provide: ActivatedRoute, useValue: {} },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    sanitizer = TestBed.inject(DomSanitizer);
    sanitizerSpy = jest.spyOn(sanitizer, 'bypassSecurityTrustResourceUrl');

    authFacadeMock = TestBed.inject(MepAuthenticateFacade) as unknown as MepAuthenticateFacadeMock;
    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit sanitizes url and subscribes to token', () => {
    fixture.detectChanges();
    expect(sanitizerSpy).toHaveBeenCalledWith('https://studio.dev.trimble-ai.com/embedded');
    authFacadeMock.sessionTokenSubject.next({ accessToken: 'abc123' } as SessionToken);
    expect(component.provideToken()).toBe('abc123');
  });

  it('provideConfig returns expected config', () => {
    const cfg = component.provideConfig();
    expect(cfg).toMatchObject({
      defaultAgentId: '26b4d671-9151-4a6d-953b-160a379bfb2d',
      initialContentVariant: 'Chat',
      theme: 'light',
      variant: 'Minimal',
      environment: 'development',
      hideModelSelection: true,
    });
  });

  it('provideToken returns empty then current token after emission', () => {
    fixture.detectChanges();
    expect(component.provideToken()).toBe('');
    authFacadeMock.sessionTokenSubject.next({ accessToken: 'tok-001' } as SessionToken);
    expect(component.provideToken()).toBe('tok-001');
  });

  it('provideDocumentType should resolve with empty string if no token', async () => {
    component['documentType'] = DocumentType.AllData;
    const result = await component.provideContext();
    expect(result).toEqual({
      context: [
        {
          description: 'documentType',
          value: DocumentType.AllData,
        },
      ],
    });
  });

  it('ngAfterViewInit wires listenToChatUi', () => {
    fixture.detectChanges(); // runs ngOnInit + ngAfterViewInit

    expect(listenToChatUiMock).toHaveBeenCalledTimes(1);

    const [passedEl, passedUrl, cfgFn, tokenFn] = listenToChatUiMock.mock.calls[0];
    expect(passedEl).toBeInstanceOf(HTMLIFrameElement);
    expect(passedUrl).toBe('https://studio.dev.trimble-ai.com/embedded');

    authFacadeMock.sessionTokenSubject.next({ accessToken: 'zzz' } as SessionToken);
    expect(typeof cfgFn).toBe('function');
    expect(typeof tokenFn).toBe('function');
    expect(cfgFn()).toMatchObject(component.provideConfig());
    expect(tokenFn()).toBe('zzz');
  });

  it('ngOnDestroy unsubscribes', () => {
    fixture.detectChanges();
    authFacadeMock.sessionTokenSubject.next({ accessToken: 'before' } as SessionToken);
    expect(component.provideToken()).toBe('before');
    const spyUnsub = jest.fn();
    (component as any).unsubscribeChatUi = spyUnsub;
    component.ngOnDestroy();
    expect(spyUnsub).toHaveBeenCalledTimes(1);
    authFacadeMock.sessionTokenSubject.next({ accessToken: 'after' } as SessionToken);
    expect(component.provideToken()).toBe('before');
  });

  describe('setContext', () => {
    let component: HomePageComponent;

    beforeEach(() => {
      component = new HomePageComponent({} as any, {} as any);
    });

    it('should set loading to false in provideConfig', () => {
      component.loading = true;
      component.provideConfig();
      expect(component.loading).toBe(false);
    });

    it('should set documentType to a string value in setContext', () => {
      component.setContext('AllData');
      expect((component as any).documentType).toBe('AllData');
    });

    it('should set documentType to undefined in setContext', () => {
      component.setContext(undefined);
      expect((component as any).documentType).toBeUndefined();
    });
  });
});
