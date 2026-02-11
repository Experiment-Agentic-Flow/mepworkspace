import { TestBed, ComponentFixture } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, ElementRef, provideZoneChangeDetection } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { BehaviorSubject, Subject } from 'rxjs';
import { HomePageComponent } from './home-page.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { ActivatedRoute } from '@angular/router';

const listenToChatUiMock = jest.fn().mockReturnValue(jest.fn());
const updateConfigMock = jest.fn();

jest.mock('@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript', () => ({
  listenToChatUi: (...args: any[]) => listenToChatUiMock(...args),
  ChatUiVariants: { Minimal: 'Minimal' },
  ContentVariants: { Chat: 'Chat' },
}));

jest.mock('@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript', () => ({
  listenToChatUi: (...args: any[]) => listenToChatUiMock(...args),
  updateConfig: (...args: any[]) => updateConfigMock(...args),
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
  let openThread$: Subject<string>;
  let toggleSidebar$: Subject<boolean>;
  let threads$: Subject<boolean>;

  beforeEach(async () => {
    toggleSidebar$ = new Subject<boolean>();
    threads$ = new Subject<boolean>();
    openThread$ = new Subject<string>();
    sidebarFacade = {
      toggleSidebar: jest.fn(),
      resetThread: jest.fn(),
      toggleSidebar$: toggleSidebar$.asObservable(),
      loadThreads: jest.fn(),
      threads$: threads$.asObservable(),
      openThread$: openThread$.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [
        { provide: MepAuthenticateFacade, useClass: MepAuthenticateFacadeMock },
        { provide: SidebarFacade, useValue: sidebarFacade },
        { provide: ActivatedRoute, useValue: {} },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    sanitizer = TestBed.inject(DomSanitizer);
    sanitizerSpy = jest.spyOn(sanitizer, 'bypassSecurityTrustResourceUrl');

    authFacadeMock = TestBed.inject(MepAuthenticateFacade) as any;

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;

    const iframe = document.createElement('iframe');
    component.chatIframe = new ElementRef(iframe);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit should sanitize URL + subscribe to token', () => {
    fixture.detectChanges();

    expect(sanitizerSpy).toHaveBeenCalled();

    authFacadeMock.sessionTokenSubject.next({ accessToken: 'abc123' } as SessionToken);

    expect(component.provideToken()).toBe('abc123');
  });

  it('provideConfig should return correct config and set loading=false', () => {
    component.loading = true;

    const cfg = component.provideConfig();

    expect(cfg).toMatchObject({
      initialContentVariant: 'Chat',
      variant: 'Minimal',
      theme: 'light',
      hideModelSelection: true,
    });

    expect(component.loading).toBe(false);
  });

  it('provideToken returns expected token values before and after update', () => {
    fixture.detectChanges();

    expect(component.provideToken()).toBe('');

    authFacadeMock.sessionTokenSubject.next({ accessToken: 'tok-001' } as SessionToken);
    expect(component.provideToken()).toBe('tok-001');
  });

  it('provideContext returns expected context object', async () => {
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
    fixture.detectChanges();

    expect(listenToChatUiMock).toHaveBeenCalledTimes(1);

    const [iframeEl, iframeUrl, configFn, tokenFn] = listenToChatUiMock.mock.calls[0];

    expect(iframeEl).toBeInstanceOf(HTMLIFrameElement);
    expect(typeof configFn).toBe('function');
    expect(typeof tokenFn).toBe('function');

    authFacadeMock.sessionTokenSubject.next({ accessToken: 'test' } as SessionToken);
    expect(tokenFn()).toBe('test');
    expect(configFn()).toMatchObject(component.provideConfig());
  });

  it('setContext assigns the documentType', () => {
    component.setContext('AllData');
    expect((component as any).documentType).toBe('AllData');
  });

  it('setContext should allow undefined', () => {
    component.setContext(undefined);
    expect((component as any).documentType).toBeUndefined();
  });

  it('should NOT set selectedThreadId or call updateConfig when id is null', () => {
    component.chatIframe = new ElementRef(document.createElement('iframe'));

    fixture.detectChanges();

    openThread$.next(null);

    expect((component as any).selectedThreadId).toBeNull();
    expect(updateConfigMock).not.toHaveBeenCalled();
  });

  it('should set selectedThreadId AND call updateConfig when id and iframe exist', () => {
    const iframe = document.createElement('iframe');
    component.chatIframe = new ElementRef(iframe);

    fixture.detectChanges();

    openThread$.next('test-thread-id');

    expect((component as any).selectedThreadId).toBe('test-thread-id');

    expect(updateConfigMock).toHaveBeenCalledWith(
      expect.any(HTMLIFrameElement),
      component['rawUrl'],
      expect.any(Object)
    );
  });
});
