import { TestBed } from '@angular/core/testing';
import { LC_MESSAGE_HUB_NAME, LC_MESSAGE_URI } from '@hcworkspace/livecount/message/tokens';
import { createSignalRHub, hubNotFound, ISignalRHub } from '@hcworkspace/livecount/signalr/data-access';
import { windowLocationIsLogin } from '@hcworkspace/livecount/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as LiveCountMessageActions from './+state/livecount-message.actions';
import { LiveCountMessageHandler } from './+state/livecount-message.handler';
import { LiveCountMessageName } from './+state/models/livecount-message-names';
import { ReceivedLiveCountMessage, SentLiveCountMessage } from './+state/models/livecount-messages';
import {
  LcMessageProtocolProvider,
  livecountMessage_api_value,
  ngrxSignalr,
  webviewMessageEnabled_storageKey,
} from './lc-message.protocol';

jest.mock('@hcworkspace/livecount/utilities/routing', () => ({
  windowLocationIsLogin: jest.fn(),
}));

describe('LcMessageProtocolProvider', () => {
  const signalrUrl = 'https://test-signalr-url';

  let authenticateApi: jest.Mocked<AuthenticateApi>;
  let findHubSpy: jest.SpyInstance<ISignalRHub | undefined>;
  let livecountMessageHandler: jest.Mocked<LiveCountMessageHandler>;
  let provider: LcMessageProtocolProvider;
  let sessionStorage: jest.Mocked<SessionStorageService>;
  let store: MockStore;
  let storeDispatchSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    (windowLocationIsLogin as jest.Mock).mockReturnValue(false);

    authenticateApi = {
      userId: jest.fn().mockReturnValue('test-user-id'),
    } as unknown as jest.Mocked<AuthenticateApi>;

    sessionStorage = {
      get: jest.fn().mockReturnValue('false'),
      set: jest.fn(),
      remove: jest.fn(),
      clear: jest.fn(),
    } as unknown as jest.Mocked<SessionStorageService>;

    livecountMessageHandler = {
      handle: jest.fn(),
    } as unknown as jest.Mocked<LiveCountMessageHandler>;

    TestBed.configureTestingModule({
      providers: [
        LcMessageProtocolProvider,
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: LC_MESSAGE_URI, useValue: signalrUrl },
        { provide: SessionStorageService, useValue: sessionStorage },
        { provide: LiveCountMessageHandler, useValue: livecountMessageHandler },
        provideMockStore(),
      ],
    });

    provider = TestBed.inject(LcMessageProtocolProvider);
    store = TestBed.inject(MockStore);
    storeDispatchSpy = jest.spyOn(store, 'dispatch');
    findHubSpy = jest.spyOn(ngrxSignalr, 'findHub');
    findHubSpy.mockImplementation(() => undefined);
  });

  afterEach(() => {
    delete (window as any).chrome;
  });

  it('should send message via SignalR when a hub exists', () => {
    const hub = {
      send: jest.fn(),
      stop: jest.fn(),
    } as unknown as ISignalRHub;

    findHubSpy.mockReturnValue(hub);

    const protocol = provider.protocol();
    expect(protocol).toBeDefined();

    const message: SentLiveCountMessage = {
      action: LiveCountMessageName.setDrawingActive,
      actionParams: { drawingId: 'drawing-42' },
    };

    protocol.sendMessage(message);

    expect(findHubSpy).toHaveBeenCalledWith(LC_MESSAGE_HUB_NAME, signalrUrl);
    expect(hub.send).toHaveBeenCalledWith('SendMessageToUser', 'test-user-id', JSON.stringify(message));
    expect(TestBed.inject(Logger).debug).toHaveBeenCalledWith(
      '%c Sent LC SignalR message',
      'background: #222; color: cyan',
      message
    );
  });

  it('should dispatch hubNotFound when SignalR hub cannot be located', () => {
    findHubSpy.mockReturnValue(undefined);

    const protocol = provider.protocol();
    const message: SentLiveCountMessage = {
      action: LiveCountMessageName.cancelTakeoff,
      actionParams: {},
    };

    protocol.sendMessage(message);

    expect(storeDispatchSpy).toHaveBeenCalledWith(hubNotFound({ hubName: LC_MESSAGE_HUB_NAME, url: signalrUrl }));
  });

  it('should register the SignalR hub and dispose it on cleanup', () => {
    const hub = {
      send: jest.fn(),
      stop: jest.fn(),
    } as unknown as ISignalRHub;

    findHubSpy.mockReturnValue(hub);
    const protocol = provider.protocol();

    storeDispatchSpy.mockClear();
    const dispose = protocol.addMessageHandler();

    expect(storeDispatchSpy).toHaveBeenCalledWith(createSignalRHub({ hubName: LC_MESSAGE_HUB_NAME, url: signalrUrl }));

    storeDispatchSpy.mockClear();
    dispose();

    expect(findHubSpy).toHaveBeenLastCalledWith(LC_MESSAGE_HUB_NAME, signalrUrl);
    expect(hub.stop).toHaveBeenCalledTimes(1);
    expect(storeDispatchSpy).not.toHaveBeenCalledWith(hubNotFound({ hubName: LC_MESSAGE_HUB_NAME, url: signalrUrl }));
  });

  it('should dispatch hubNotFound when disposing without an active hub', () => {
    const protocol = provider.protocol();

    storeDispatchSpy.mockClear();
    const dispose = protocol.addMessageHandler();

    expect(storeDispatchSpy).toHaveBeenCalledWith(createSignalRHub({ hubName: LC_MESSAGE_HUB_NAME, url: signalrUrl }));

    storeDispatchSpy.mockClear();
    dispose();

    expect(findHubSpy).toHaveBeenCalledWith(LC_MESSAGE_HUB_NAME, signalrUrl);
    expect(storeDispatchSpy).toHaveBeenCalledWith(hubNotFound({ hubName: LC_MESSAGE_HUB_NAME, url: signalrUrl }));
  });

  it('should persist web view toggle state in session storage', async () => {
    provider.webViewMessageEnabled.set(true);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sessionStorage.set).toHaveBeenLastCalledWith(webviewMessageEnabled_storageKey, 'true');

    sessionStorage.set.mockClear();

    provider.webViewMessageEnabled.set(false);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sessionStorage.set).toHaveBeenLastCalledWith(webviewMessageEnabled_storageKey, 'false');
  });

  it('should use the WebView protocol when enabled and WebView is available', () => {
    const postMessage = jest.fn();
    const addEventListener = jest.fn();
    const removeEventListener = jest.fn();

    (window as any).chrome = {
      webview: {
        postMessage,
        addEventListener,
        removeEventListener,
      },
    };

    provider.webViewMessageEnabled.set(true);
    storeDispatchSpy.mockClear();

    const protocol = provider.protocol();
    expect(protocol).toBeDefined();

    const sentMessage: SentLiveCountMessage = {
      action: LiveCountMessageName.setDrawingActive,
      actionParams: { drawingId: 'drawing-7' },
    };

    protocol.sendMessage(sentMessage);

    expect(postMessage).toHaveBeenCalledWith({ api: livecountMessage_api_value, message: sentMessage });
    expect(TestBed.inject(Logger).debug).toHaveBeenCalledWith(
      '%c Sent LC WebView message',
      'background: #222; color: cyan',
      sentMessage
    );

    const dispose = protocol.addMessageHandler();

    expect(addEventListener).toHaveBeenCalledWith('message', expect.any(Function));
    expect(storeDispatchSpy).toHaveBeenCalledWith(LiveCountMessageActions.ready());

    const listener = addEventListener.mock.calls[0][1] as EventListener;
    const receivedMessage: ReceivedLiveCountMessage = {
      action: LiveCountMessageName.addTakeoff,
      actionParams: {
        takeoffId: 'takeoff-1',
        takeoffMode: 'Count',
        drawingId: 'drawing-1',
        systemId: 'system-1',
        systemName: 'System Name',
      },
    };

    listener({
      data: {
        api: livecountMessage_api_value,
        message: receivedMessage,
      },
    } as MessageEvent);

    expect(livecountMessageHandler.handle).toHaveBeenCalledWith(receivedMessage);

    dispose();

    expect(removeEventListener).toHaveBeenCalledWith('message', listener);
  });

  it('should ignore webview message events that do not match LC payload shape', () => {
    const addEventListener = jest.fn();
    const removeEventListener = jest.fn();

    (window as any).chrome = {
      webview: {
        postMessage: jest.fn(),
        addEventListener,
        removeEventListener,
      },
    };

    provider.webViewMessageEnabled.set(true);
    const protocol = provider.protocol();

    const dispose = protocol.addMessageHandler();
    const listener = addEventListener.mock.calls[0][1] as EventListener;

    listener({ data: { api: 'some-other-api', message: { any: 'payload' } } } as MessageEvent);

    expect(livecountMessageHandler.handle).not.toHaveBeenCalled();

    dispose();
    expect(removeEventListener).toHaveBeenCalledWith('message', listener);
  });

  it('should initialize web view message as disabled on login without reading session storage', () => {
    findHubSpy.mockRestore();
    TestBed.resetTestingModule();

    (windowLocationIsLogin as jest.Mock).mockReturnValue(true);

    sessionStorage = {
      get: jest.fn().mockReturnValue('true'),
      set: jest.fn(),
      remove: jest.fn(),
      clear: jest.fn(),
    } as unknown as jest.Mocked<SessionStorageService>;

    TestBed.configureTestingModule({
      providers: [
        LcMessageProtocolProvider,
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: LC_MESSAGE_URI, useValue: signalrUrl },
        { provide: SessionStorageService, useValue: sessionStorage },
        { provide: LiveCountMessageHandler, useValue: livecountMessageHandler },
        provideMockStore(),
      ],
    });

    provider = TestBed.inject(LcMessageProtocolProvider);
    store = TestBed.inject(MockStore);
    storeDispatchSpy = jest.spyOn(store, 'dispatch');
    findHubSpy = jest.spyOn(ngrxSignalr, 'findHub');
    findHubSpy.mockImplementation(() => undefined);

    expect(sessionStorage.get).not.toHaveBeenCalled();
    expect(provider.webViewMessageEnabled()).toBe(false);
  });

  it('should fall back to iframe protocol when WebView is unavailable', () => {
    delete (window as any).chrome;

    const parentMock = {
      postMessage: jest.fn(),
    } as unknown as Window;
    const parentGetterSpy = jest.spyOn(window, 'parent', 'get').mockReturnValue(parentMock);
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

    provider.webViewMessageEnabled.set(true);

    const protocol = provider.protocol();
    expect(protocol).toBeDefined();

    const sentMessage: SentLiveCountMessage = {
      action: LiveCountMessageName.setDrawingActive,
      actionParams: { drawingId: 'drawing-iframe' },
    };

    protocol.sendMessage(sentMessage);

    expect(parentMock.postMessage).toHaveBeenNthCalledWith(
      1,
      { api: livecountMessage_api_value, message: sentMessage },
      'http://localhost:4301'
    );
    expect(parentMock.postMessage).toHaveBeenNthCalledWith(
      2,
      { api: livecountMessage_api_value, message: sentMessage },
      'https://dev-livecount-studio.mepdevelopment.net'
    );

    storeDispatchSpy.mockClear();
    const dispose = protocol.addMessageHandler();

    expect(addEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));
    expect(storeDispatchSpy).toHaveBeenCalledWith(LiveCountMessageActions.ready());

    const listener = addEventListenerSpy.mock.calls[0][1] as EventListener;
    const receivedMessage: ReceivedLiveCountMessage = {
      action: LiveCountMessageName.selectTakeoff,
      actionParams: { takeoffId: ['takeoff-iframe'] },
    };

    listener({
      data: {
        api: livecountMessage_api_value,
        message: receivedMessage,
      },
    } as MessageEvent);

    expect(livecountMessageHandler.handle).toHaveBeenCalledWith(receivedMessage);

    dispose();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('message', listener);

    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
    parentGetterSpy.mockRestore();
  });
});
