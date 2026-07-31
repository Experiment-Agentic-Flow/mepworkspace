import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AiAssistantFacade, AiToolBridgeService } from '@hcworkspace/fabui/ai-assistant/data-access';
import { AiAssistantConfig } from '@hcworkspace/fabui/ai-assistant/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { AiAssistantPanelComponent } from './ai-assistant-panel.component';

const unsubscribeChatUiMock = jest.fn();
const listenToChatUiMock = jest.fn().mockReturnValue(unsubscribeChatUiMock);
const updateConfigMock = jest.fn();

jest.mock('@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript', () => ({
  listenToChatUi: (...args: unknown[]) => listenToChatUiMock(...args),
  updateConfig: (...args: unknown[]) => updateConfigMock(...args),
  ChatUiVariants: { Minimal: 'Minimal', Full: 'Full' },
  ContentVariants: { Chat: 'Chat' },
  CHAT_UI_URLS: {
    development: 'https://embed.dev.trimble-ai.com',
    stage: 'https://embed.stage.trimble-ai.com',
    prod: 'https://embed.ai.trimble.com',
  },
}));

describe('AiAssistantPanelComponent', () => {
  let fixture: ComponentFixture<AiAssistantPanelComponent>;
  let component: AiAssistantPanelComponent;
  let isPanelOpen: ReturnType<typeof signal<boolean>>;
  let token$: BehaviorSubject<string | null>;
  let facade: { isPanelOpen: typeof isPanelOpen };
  let toolBridge: {
    buildLocalTools: jest.Mock;
    buildEmptyTools: jest.Mock;
    buildRunContext: jest.Mock;
  };
  let config: AiAssistantConfig;
  let matchMediaResult: {
    matches: boolean;
    media: string;
    addEventListener: jest.Mock;
    removeEventListener: jest.Mock;
  };
  let colorSchemeChangeHandler: (() => void) | undefined;

  const createComponent = async (): Promise<void> => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [AiAssistantPanelComponent],
      providers: [
        { provide: AiAssistantFacade, useValue: facade },
        { provide: AiAssistantConfig, useValue: config },
        { provide: MepAuthenticateFacade, useValue: { token$: token$.asObservable() } },
        { provide: AiToolBridgeService, useValue: toolBridge },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AiAssistantPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.resetAllMocks();
    listenToChatUiMock.mockReturnValue(unsubscribeChatUiMock);
    colorSchemeChangeHandler = undefined;

    matchMediaResult = {
      matches: false,
      media: '(prefers-color-scheme: dark)',
      addEventListener: jest.fn((event: string, handler: () => void) => {
        if (event === 'change') {
          colorSchemeChangeHandler = handler;
        }
      }),
      removeEventListener: jest.fn(),
    };

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: jest.fn().mockReturnValue(matchMediaResult),
    });

    isPanelOpen = signal(false);
    token$ = new BehaviorSubject<string | null>(null);
    facade = { isPanelOpen };
    toolBridge = {
      buildLocalTools: jest.fn().mockReturnValue({ runTime: { local: true }, global: {} }),
      buildEmptyTools: jest.fn().mockReturnValue({ runTime: {}, global: {} }),
      buildRunContext: jest.fn().mockReturnValue({
        context: [{ description: 'customerId', value: 'cust-1' }],
      }),
    };
    config = {
      agentId: 'agent-123',
      chatUiEnvironment: 'development',
      enableLocalUiTools: true,
    };
  });

  it('should create when dependencies are provided', async () => {
    await createComponent();

    expect(component).toBeTruthy();
    expect(component.targetOrigin).toBe('https://embed.dev.trimble-ai.com');
  });

  it('should not render iframe when panel is closed', async () => {
    await createComponent();

    expect(fixture.debugElement.query(By.css('iframe.ai-chat-iframe'))).toBeNull();
    expect(listenToChatUiMock).not.toHaveBeenCalled();
  });

  it('should wire listenToChatUi when panel opens and iframe is available', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('iframe.ai-chat-iframe'))).toBeTruthy();
    expect(listenToChatUiMock).toHaveBeenCalledTimes(1);

    const [iframeEl, origin, configFn, tokenFn, onBeforeRun, onUnauthorized] = listenToChatUiMock.mock.calls[0];
    expect(iframeEl).toBeInstanceOf(HTMLIFrameElement);
    expect(origin).toBe('https://embed.dev.trimble-ai.com');
    expect(typeof configFn).toBe('function');
    expect(typeof tokenFn).toBe('function');
    expect(typeof onBeforeRun).toBe('function');
    expect(typeof onUnauthorized).toBe('function');
  });

  it('should not rebind listenToChatUi when the same iframe remains bound', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();
    expect(listenToChatUiMock).toHaveBeenCalledTimes(1);

    isPanelOpen.set(true);
    fixture.detectChanges();

    expect(listenToChatUiMock).toHaveBeenCalledTimes(1);
  });

  it('should dispose listener when panel closes', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();
    expect(listenToChatUiMock).toHaveBeenCalledTimes(1);

    isPanelOpen.set(false);
    fixture.detectChanges();

    expect(unsubscribeChatUiMock).toHaveBeenCalledTimes(1);
  });

  it('should return chat ui config with light theme when system prefers light', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    const configFn = listenToChatUiMock.mock.calls[0][2] as () => unknown;
    expect(configFn()).toEqual({
      environment: 'development',
      agentId: 'agent-123',
      uiConfig: {
        variant: 'Full',
        theme: 'light',
        contentVariant: 'Chat',
        chatInput: {
          buttons: [],
          hideModelSelection: false,
        },
      },
      localization: {
        locale: 'en-US',
      },
    });
  });

  it('should return chat ui config with dark theme when system prefers dark', async () => {
    matchMediaResult.matches = true;
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    const configFn = listenToChatUiMock.mock.calls[0][2] as () => unknown;
    expect((configFn() as any).uiConfig.theme).toBe('dark');
  });

  it('should resolve token provider when auth token emits a non-empty value', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    const tokenFn = listenToChatUiMock.mock.calls[0][3] as () => Promise<string>;
    const tokenPromise = tokenFn();
    token$.next('jwt-token');

    await expect(tokenPromise).resolves.toBe('jwt-token');
  });

  it('should build local tools when enableLocalUiTools is true', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    const onBeforeRun = listenToChatUiMock.mock.calls[0][4] as (agentId: string) => Promise<unknown>;
    const result = await onBeforeRun('agent-123');

    expect(toolBridge.buildLocalTools).toHaveBeenCalled();
    expect(toolBridge.buildEmptyTools).not.toHaveBeenCalled();
    expect(result).toEqual({
      tools: { runTime: { local: true }, global: {} },
      runContext: { context: [{ description: 'customerId', value: 'cust-1' }] },
    });
  });

  it('should build empty tools when enableLocalUiTools is false', async () => {
    config.enableLocalUiTools = false;
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    const onBeforeRun = listenToChatUiMock.mock.calls[0][4] as (agentId: string) => Promise<unknown>;
    const result = await onBeforeRun('agent-123');

    expect(toolBridge.buildEmptyTools).toHaveBeenCalled();
    expect(toolBridge.buildLocalTools).not.toHaveBeenCalled();
    expect(result).toEqual({
      tools: { runTime: {}, global: {} },
      runContext: { context: [{ description: 'customerId', value: 'cust-1' }] },
    });
  });

  it('should resolve onUnauthorized to undefined', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    const onUnauthorized = listenToChatUiMock.mock.calls[0][5] as () => Promise<undefined>;
    await expect(onUnauthorized()).resolves.toBeUndefined();
  });

  it('should push updated config when color scheme changes while panel is open', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();
    expect(matchMediaResult.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));

    colorSchemeChangeHandler?.();

    expect(updateConfigMock).toHaveBeenCalledTimes(1);
    expect(updateConfigMock.mock.calls[0][0]).toBeInstanceOf(HTMLIFrameElement);
    expect(updateConfigMock.mock.calls[0][1]).toBe('https://embed.dev.trimble-ai.com');
  });

  it('should not push config when color scheme changes while panel is closed', async () => {
    await createComponent();

    colorSchemeChangeHandler?.();

    expect(updateConfigMock).not.toHaveBeenCalled();
  });

  it('should log error when listenToChatUi throws', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    listenToChatUiMock.mockImplementation(() => {
      throw new Error('sdk failed');
    });

    await createComponent();
    isPanelOpen.set(true);
    fixture.detectChanges();

    expect(consoleSpy).toHaveBeenCalledWith(
      '[AiAssistantPanel] Failed to initialize chat UI listener',
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });

  it('should log error when updateConfig throws during theme change', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    updateConfigMock.mockImplementation(() => {
      throw new Error('update failed');
    });

    await createComponent();
    isPanelOpen.set(true);
    fixture.detectChanges();

    colorSchemeChangeHandler?.();

    expect(consoleSpy).toHaveBeenCalledWith('[AiAssistantPanel] Failed to update chat UI config', expect.any(Error));
    consoleSpy.mockRestore();
  });

  it('should remove color scheme listener and dispose chat listener on destroy', async () => {
    await createComponent();

    isPanelOpen.set(true);
    fixture.detectChanges();

    fixture.destroy();

    expect(matchMediaResult.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    expect(unsubscribeChatUiMock).toHaveBeenCalled();
  });
});
