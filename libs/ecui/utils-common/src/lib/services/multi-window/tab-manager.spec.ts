import { TabBroadcastMessage } from './tab-broadcast-message';
import { TabManager } from './tab-manager';
import { TabRole } from './tab-role';

class MockBroadcastChannel {
  public static instances: MockBroadcastChannel[] = [];
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public posted: TabBroadcastMessage[] = [];
  public isClosed = false;

  constructor(public name: string) {
    MockBroadcastChannel.instances.push(this);
  }

  postMessage(message: TabBroadcastMessage): void {
    this.posted.push(message);
  }

  close(): void {
    this.isClosed = true;
  }

  emit(message: TabBroadcastMessage): void {
    this.onmessage?.({ data: message } as MessageEvent);
  }
}

describe('TabManager', () => {
  let manager: TabManager;
  let channel: MockBroadcastChannel;
  let originalPerformanceEntries: typeof performance.getEntriesByType | undefined;

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    sessionStorage.clear();

    MockBroadcastChannel.instances = [];

    (globalThis as unknown as { BroadcastChannel: typeof MockBroadcastChannel }).BroadcastChannel =
      MockBroadcastChannel;

    originalPerformanceEntries = performance.getEntriesByType;
    Object.defineProperty(performance, 'getEntriesByType', {
      configurable: true,
      value: jest.fn().mockReturnValue([]),
    });
  });

  afterEach(() => {
    if (manager) {
      manager.ngOnDestroy();
    }
    jest.useRealTimers();
    (console.log as jest.Mock).mockRestore();

    if (originalPerformanceEntries) {
      Object.defineProperty(performance, 'getEntriesByType', {
        configurable: true,
        value: originalPerformanceEntries,
      });
    } else {
      delete (performance as { getEntriesByType?: unknown }).getEntriesByType;
    }
  });

  function createManager(): void {
    manager = new TabManager();
    channel = MockBroadcastChannel.instances[0];
  }

  describe('constructor', () => {
    it('should initialize with stored id, estimateId, and role when tab is reloaded', () => {
      sessionStorage.setItem('ecui-tab-id', 'stored-id');
      sessionStorage.setItem('ecui-tab-estimate-id', 'stored-estimate');
      sessionStorage.setItem('ecui-tab-role', 'parent');
      sessionStorage.setItem('ecui-tab-session-key', 'stored-session');

      (performance.getEntriesByType as jest.Mock).mockReturnValue([{ type: 'reload' } as PerformanceNavigationTiming]);

      createManager();

      expect(sessionStorage.getItem('ecui-tab-id')).toBe('stored-id');
      expect(sessionStorage.getItem('ecui-tab-estimate-id')).toBe('stored-estimate');
      expect(sessionStorage.getItem('ecui-tab-role')).toBe('parent');
      expect(sessionStorage.getItem('ecui-tab-session-key')).toBe('stored-session');

      expect(channel.posted).toContainEqual({
        type: 'ANNOUNCE_PRESENCE',
        from: 'stored-id',
        estimateId: 'stored-estimate',
        role: 'parent',
      });

      jest.runOnlyPendingTimers();

      expect(channel.posted).toContainEqual({
        type: 'DETECT_PRESENCE',
        from: 'stored-id',
        estimateId: 'stored-estimate',
        role: 'parent',
      });
    });

    it('should generate a new id when a duplicated tab is detected', () => {
      sessionStorage.setItem('ecui-tab-id', 'stored-id');
      sessionStorage.setItem('ecui-tab-estimate-id', 'stored-estimate');
      sessionStorage.setItem('ecui-tab-role', 'parent');
      sessionStorage.setItem('ecui-tab-session-key', 'stored-session');

      (performance.getEntriesByType as jest.Mock).mockReturnValue([
        { type: 'navigate' } as PerformanceNavigationTiming,
      ]);

      createManager();

      const generatedId = sessionStorage.getItem('ecui-tab-id');

      expect(generatedId).not.toBeNull();
      expect(generatedId).not.toBe('stored-id');
      expect(sessionStorage.getItem('ecui-tab-estimate-id')).toBe('null');
      expect(sessionStorage.getItem('ecui-tab-role')).toBe('null');
      expect(sessionStorage.getItem('ecui-tab-session-key')).not.toBe('stored-session');

      const tabInfo = manager.getTabInfo();
      expect(tabInfo).toEqual({ id: generatedId as string, estimateId: null, role: null });

      expect(channel.posted).toContainEqual({
        type: 'ANNOUNCE_PRESENCE',
        from: generatedId as string,
        estimateId: null,
        role: null,
      });

      jest.runOnlyPendingTimers();

      expect(channel.posted).toContainEqual({
        type: 'DETECT_PRESENCE',
        from: generatedId as string,
        estimateId: null,
        role: null,
      });
    });

    it('should broadcast END_PRESENCE when window unloads', () => {
      let beforeUnloadHandler: (() => void) | undefined;
      const addEventListenerSpy = jest
        .spyOn(window, 'addEventListener')
        .mockImplementation((event: string, handler: EventListenerOrEventListenerObject) => {
          if (event === 'beforeunload') {
            beforeUnloadHandler = handler as () => void;
          }
        });

      createManager();
      channel.posted.length = 0;

      beforeUnloadHandler?.();

      expect(channel.posted).toEqual([
        {
          type: 'END_PRESENCE',
          from: manager.getTabInfo().id,
          estimateId: manager.getTabInfo().estimateId,
          role: manager.getTabInfo().role,
        },
      ]);

      addEventListenerSpy.mockRestore();
    });

    it('should initialize a new tab when no stored values exist', () => {
      createManager();

      const generatedId = sessionStorage.getItem('ecui-tab-id');

      expect(generatedId).not.toBeNull();
      expect(sessionStorage.getItem('ecui-tab-estimate-id')).toBe('null');
      expect(sessionStorage.getItem('ecui-tab-role')).toBe('null');
      expect(sessionStorage.getItem('ecui-tab-session-key')).toContain('TAB_SESSION_');

      expect(manager.getTabInfo()).toEqual({ id: generatedId as string, estimateId: null, role: null });

      expect(channel.posted).toContainEqual({
        type: 'ANNOUNCE_PRESENCE',
        from: generatedId as string,
        estimateId: null,
        role: null,
      });

      jest.runOnlyPendingTimers();

      expect(channel.posted).toContainEqual({
        type: 'DETECT_PRESENCE',
        from: generatedId as string,
        estimateId: null,
        role: null,
      });
    });

    it('should reuse stored id when session key is missing', () => {
      sessionStorage.setItem('ecui-tab-id', 'stored-id');
      sessionStorage.setItem('ecui-tab-estimate-id', 'stored-estimate');
      sessionStorage.setItem('ecui-tab-role', 'child');

      (performance.getEntriesByType as jest.Mock).mockReturnValue([
        { type: 'navigate' } as PerformanceNavigationTiming,
      ]);

      createManager();

      expect(sessionStorage.getItem('ecui-tab-id')).toBe('stored-id');
      expect(sessionStorage.getItem('ecui-tab-estimate-id')).toBe('stored-estimate');
      expect(sessionStorage.getItem('ecui-tab-role')).toBe('child');
      expect(sessionStorage.getItem('ecui-tab-session-key')).toContain('TAB_SESSION_');

      const tabInfo = manager.getTabInfo();
      expect(tabInfo).toEqual({ id: 'stored-id', estimateId: 'stored-estimate', role: TabRole.Child });

      expect(channel.posted).toContainEqual({
        type: 'ANNOUNCE_PRESENCE',
        from: 'stored-id',
        estimateId: 'stored-estimate',
        role: TabRole.Child,
      });
    });
  });

  describe('setTabProperties', () => {
    it('should set tab properties and broadcast the update when setTabProperties is called', () => {
      createManager();

      channel.posted.length = 0;

      manager.setTabProperties('estimate-1', TabRole.Parent);

      expect(sessionStorage.getItem('ecui-tab-estimate-id')).toBe('estimate-1');
      expect(sessionStorage.getItem('ecui-tab-role')).toBe('parent');
      expect(manager.getTabInfo().estimateId).toBe('estimate-1');
      expect(manager.getTabInfo().role).toBe(TabRole.Parent);
      expect(channel.posted).toContainEqual({
        type: 'SET_PROPERTIES',
        from: manager.getTabInfo().id,
        estimateId: 'estimate-1',
        role: 'parent',
      });
    });
  });

  describe('handleMessage', () => {
    it('should announce own presence when receiving DETECT_PRESENCE from another tab', () => {
      createManager();
      channel.posted.length = 0;

      channel.emit({ type: 'DETECT_PRESENCE', from: 'other-id', estimateId: 'estimate-2', role: TabRole.Child });

      expect(channel.posted).toEqual([
        {
          type: 'ANNOUNCE_PRESENCE',
          from: manager.getTabInfo().id,
          estimateId: manager.getTabInfo().estimateId,
          role: manager.getTabInfo().role,
        },
      ]);
    });

    it('should add, update, and remove other tabs when receiving lifecycle broadcast messages', () => {
      createManager();
      channel.posted.length = 0;

      expect(manager.otherTabs()).toEqual([]);

      channel.emit({ type: 'ANNOUNCE_PRESENCE', from: 'other-id', estimateId: 'estimate-2', role: TabRole.Child });
      expect(manager.otherTabs()).toEqual([{ id: 'other-id', estimateId: 'estimate-2', role: TabRole.Child }]);

      // Duplicate ANNOUNCE_PRESENCE should not add the tab again
      channel.emit({ type: 'ANNOUNCE_PRESENCE', from: 'other-id', estimateId: 'estimate-2', role: TabRole.Child });
      expect(manager.otherTabs()).toHaveLength(1);
      expect(manager.otherTabs()).toEqual([{ id: 'other-id', estimateId: 'estimate-2', role: TabRole.Child }]);

      channel.emit({ type: 'SET_PROPERTIES', from: 'other-id', estimateId: 'estimate-3', role: TabRole.Listener });
      expect(manager.otherTabs()).toEqual([{ id: 'other-id', estimateId: 'estimate-3', role: TabRole.Listener }]);

      channel.emit({ type: 'END_PRESENCE', from: 'other-id', estimateId: 'estimate-3', role: TabRole.Listener });
      expect(manager.otherTabs()).toEqual([]);
    });

    it('should ignore messages and not update otherTabs when message is from the same tab', () => {
      createManager();
      channel.posted.length = 0;

      const selfId = manager.getTabInfo().id;

      channel.emit({ type: 'ANNOUNCE_PRESENCE', from: selfId, estimateId: 'estimate-1', role: TabRole.Parent });
      channel.emit({ type: 'SET_PROPERTIES', from: selfId, estimateId: 'estimate-1', role: TabRole.Parent });
      channel.emit({ type: 'END_PRESENCE', from: selfId, estimateId: 'estimate-1', role: TabRole.Parent });

      expect(manager.otherTabs()).toEqual([]);
      expect(channel.posted).toEqual([]);
    });

    it('should ignore SET_PROPERTIES and not add tab when tab is not in the known list', () => {
      createManager();
      channel.posted.length = 0;

      channel.emit({ type: 'SET_PROPERTIES', from: 'unknown-id', estimateId: 'estimate-1', role: TabRole.Parent });

      expect(manager.otherTabs()).toEqual([]);
    });

    it('should keep other tabs unchanged when updating a different tab', () => {
      createManager();
      channel.posted.length = 0;

      channel.emit({ type: 'ANNOUNCE_PRESENCE', from: 'tab-a', estimateId: 'estimate-a', role: TabRole.Parent });
      channel.emit({ type: 'ANNOUNCE_PRESENCE', from: 'tab-b', estimateId: 'estimate-b', role: TabRole.Child });

      channel.emit({ type: 'SET_PROPERTIES', from: 'tab-a', estimateId: 'estimate-a2', role: TabRole.Listener });

      expect(manager.otherTabs()).toEqual([
        { id: 'tab-a', estimateId: 'estimate-a2', role: TabRole.Listener },
        { id: 'tab-b', estimateId: 'estimate-b', role: TabRole.Child },
      ]);
    });
  });

  describe('cleanup', () => {
    it('should close the broadcast channel when destroyed', () => {
      createManager();
      expect(channel.isClosed).toBe(false);
      manager.ngOnDestroy();
      expect(channel.isClosed).toBe(true);
    });
  });
});
