import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { BehaviorSubject, of } from 'rxjs';
import { HomePageComponent } from './home-page.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ActivatedRoute } from '@angular/router';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';

const unsubscribeChatUiMock = jest.fn();
const listenToChatUiMock = jest.fn().mockReturnValue(unsubscribeChatUiMock);

jest.mock('@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript', () => ({
  listenToChatUi: (...args: any[]) => listenToChatUiMock(...args),
  ChatUiVariants: { Minimal: 'Minimal', Full: 'Full' },
  ContentVariants: { Chat: 'Chat' },
  CHAT_UI_URLS: {
    development: 'https://embed.dev.trimble-ai.com',
    stage: 'https://embed.stage.trimble-ai.com',
    prod: 'https://embed.ai.trimble.com',
  },
}));

class MepAuthenticateFacadeMock {
  sessionTokenSubject = new BehaviorSubject<SessionToken>({ accessToken: '' } as SessionToken);
  sessionToken$ = this.sessionTokenSubject.asObservable();
  userName$ = new BehaviorSubject<string>('Test User').asObservable();
  userEmail$ = new BehaviorSubject<string>('test@example.com').asObservable();
}

describe('HomePageComponent', () => {
  let fixture: ComponentFixture<HomePageComponent>;
  let component: HomePageComponent;
  let sanitizer: DomSanitizer;
  let sanitizerSpy: jest.SpyInstance;
  let authFacadeMock: MepAuthenticateFacadeMock;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [
        { provide: MepAuthenticateFacade, useClass: MepAuthenticateFacadeMock },
        { provide: ActivatedRoute, useValue: {} },
        {
          provide: SidebarFacade,
          useValue: { toggleSidebar$: of(false), toggleSidebar: jest.fn(), resetToggleSidebar: jest.fn() },
        },
        provideZoneChangeDetection()
      ],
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
      uiConfig: {
        contentVariant: 'Chat',
        variant: 'Full',
        theme: 'light',
        chatInput: {
          hideModelSelection: true,
        },
      },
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
      tools: {
        runTime: {},
        global: {},
      },
      runContext: {
        context: [
          {
            description: 'customerId',
            value: '',
          },
        ],
      },
    });
  });

  it('provideContext returns customerId set via setContext', async () => {
    component.setContext('cust-xyz');

    const result = await component.provideContext();

    expect(result.runContext.context[0].value).toBe('cust-xyz');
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

  it('ngAfterViewInit does not wire listenToChatUi when chatIframe is not set', async () => {
    component.chatIframe = undefined as any;

    await component.ngAfterViewInit();

    expect(listenToChatUiMock).not.toHaveBeenCalled();
  });

  it('ngOnDestroy unsubscribes from listenToChatUi', async () => {
    await component.ngAfterViewInit();

    component.ngOnDestroy();

    expect(unsubscribeChatUiMock).toHaveBeenCalledTimes(1);
  });

  it('setContext assigns customerId', () => {
    component.setContext('cust-001');
    expect((component as any).customerId).toBe('cust-001');
  });

  it('setContext should allow undefined', () => {
    component.setContext(undefined);
    expect((component as any).customerId).toBeUndefined();
  });
});
