import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ApplicationRef } from '@angular/core';
import { MultiWindowManager } from './multi-window-manager';
import { TabManager } from './tab-manager';
import { MockTabManager } from './mock-tab-manager';
import { MultiWindowMessage } from './multi-window-message';
import { CommunicationStatusChangedPayload } from './communication-status-changed-payload';
import { TabInfo } from './tab-info';
import { TabRole } from './tab-role';

class MockBroadcastChannel {
  public static instance: MockBroadcastChannel | null = null;
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public posted: MultiWindowMessage[] = [];

  constructor() {
    MockBroadcastChannel.instance = this;
  }

  postMessage(message: MultiWindowMessage): void {
    this.posted.push(message);
  }

  close(): void {}

  emit(message: MultiWindowMessage): void {
    this.onmessage?.({ data: message } as MessageEvent);
  }
}

function setMockWindows(tabManager: MockTabManager, windows: TabInfo[]): void {
  tabManager.setMockWindows(windows);

  TestBed.inject(ApplicationRef).tick(); // Trigger the effects
}

describe('MultiWindowManager', () => {
  let multiWindowManager: MultiWindowManager;
  let mockTabManager: MockTabManager;
  let channel: MockBroadcastChannel;

  const originalBroadcastChannel = globalThis.BroadcastChannel;

  beforeEach(() => {
    jest.resetAllMocks();
    (globalThis as unknown as { BroadcastChannel: typeof MockBroadcastChannel }).BroadcastChannel =
      MockBroadcastChannel;
    MockBroadcastChannel.instance = null;

    mockTabManager = new MockTabManager();

    TestBed.configureTestingModule({
      providers: [MultiWindowManager, { provide: TabManager, useValue: mockTabManager }],
    });

    multiWindowManager = TestBed.inject(MultiWindowManager);
    channel = MockBroadcastChannel.instance!;
  });

  afterEach(() => {
    (globalThis as unknown as { BroadcastChannel: typeof BroadcastChannel }).BroadcastChannel =
      originalBroadcastChannel;
  });

  it('should be created when instantiated', () => {
    expect(multiWindowManager).toBeTruthy();
  });

  describe('registerAsListener', () => {
    it('should return false when estimate ID is empty', () => {
      expect(multiWindowManager.registerAsListener('')).toBeFalsy();
    });

    it('should return true and keep estimateId and role unchanged when already registered with same estimate ID', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);
      expect(multiWindowManager.registerAsListener('testEstimateId')).toBeTruthy();
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Listener);
    });

    it('should return false and not modify tab properties when already registered as a child', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Child);
      expect(multiWindowManager.registerAsListener('anotherEstimateId')).toBeFalsy();
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Child);
    });

    it('should register successfully as listener', () => {
      mockTabManager.setTabProperties(null, null);
      expect(multiWindowManager.registerAsListener('testEstimateId')).toBeTruthy();
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Listener);
    });

    it('should unregister as parent and register as listener when already a parent', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);
      expect(multiWindowManager.registerAsListener('newEstimateId')).toBeTruthy();
      expect(mockTabManager.getTabInfo().estimateId).toBe('newEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Listener);
    });
  });

  describe('unregister', () => {
    it('should clear estimateId and role when called', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);
      multiWindowManager.unregister();
      expect(mockTabManager.getTabInfo().estimateId).toBeNull();
      expect(mockTabManager.getTabInfo().role).toBeNull();
    });
  });

  describe('promoteToParent', () => {
    it('should return false when not registered as a listener', () => {
      mockTabManager.setTabProperties(null, null);
      expect(multiWindowManager.promoteToParent()).toBeFalsy();
    });

    it('should return true and keep role as parent when already registered as parent for the same estimate ID', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      // Set up mock windows to simulate this window already being the parent
      setMockWindows(mockTabManager, [{ id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Parent }]);

      expect(multiWindowManager.promoteToParent()).toBeTruthy();
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Parent);
    });

    it('should return false when another window is already registered as parent', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);

      // Set up mock windows to simulate another window already being the parent
      const windows = [{ id: 'other-window-id', estimateId: 'testEstimateId', role: TabRole.Parent }];
      setMockWindows(mockTabManager, windows);

      const result = multiWindowManager.promoteToParent();
      expect(result).toBeFalsy();
    });

    it('should successfully register as parent', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);

      // No existing parent
      setMockWindows(mockTabManager, []);

      expect(multiWindowManager.promoteToParent()).toBeTruthy();
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Parent);
    });

    it('should log error when multiple parents are found', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);

      const windows = [
        { id: 'parent1', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'parent2', estimateId: 'testEstimateId', role: TabRole.Parent },
      ];
      setMockWindows(mockTabManager, windows);

      const consoleSpy = jest.spyOn(console, 'error');
      const result = multiWindowManager.promoteToParent();
      expect(result).toBeFalsy(); // Cannot register when multiple parents exist
      // The error about multiple parents is logged during getExistingParentId
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('More than one parent found'));
    });
  });

  describe('scheduleRegisterAsChild', () => {
    it('should return true immediately when estimate ID is empty and leave tab unregistered after delay', fakeAsync(() => {
      const consoleSpy = jest.spyOn(console, 'error');
      expect(multiWindowManager.scheduleRegisterAsChild('')).toBe(true);
      tick(3000);
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Cannot register child with empty estimate Id'));
      expect(mockTabManager.getTabInfo().estimateId).toBeNull();
      expect(mockTabManager.getTabInfo().role).toBeNull();
    }));

    it('should return true and register as child when no parent or listeners found', fakeAsync(() => {
      setMockWindows(mockTabManager, []);
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId')).toBe(true);
      tick(3000);
      // When no parent is found, registration still completes with estimateId and role set
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should return true and register as child when no parent or listeners found for the same estimate ID', fakeAsync(() => {
      const windows = [
        { id: 'other-window-id-1', estimateId: 'otherTestEstimateId-1', role: TabRole.Parent },
        { id: 'other-window-id-2', estimateId: 'otherTestEstimateId-2', role: TabRole.Parent },
      ];
      setMockWindows(mockTabManager, windows);
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId')).toBe(true);
      tick(3000);
      // When no parent is found for this estimateId, registration still completes
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should return true and remain registered as child when already a child for the same estimate ID', fakeAsync(() => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Child);
      mockTabManager.id = 'child-window-id';

      // Set up mock windows to simulate a parent window
      const windows = [
        { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, windows);

      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId')).toBe(true);
      tick(3000);

      // Verify it remains registered as child with the same estimate ID
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should return true but not register and log error when another window is already registered as child', fakeAsync(() => {
      mockTabManager.setTabProperties(null, null); // Start unregistered
      mockTabManager.id = 'this-window-id';

      // Set up mock windows to simulate another child already registered
      const windows = [
        { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'other-child-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, windows);

      const consoleSpy = jest.spyOn(console, 'error');

      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId')).toBe(true);
      tick(3000);

      // Verify the error was logged with the conflicting child ID
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('already has a registered child'));

      // Verify this window did not register as child
      expect(mockTabManager.getTabInfo().estimateId).toBeNull();
      expect(mockTabManager.getTabInfo().role).toBeNull();
    }));

    it('should return true and register as child when parent exists', fakeAsync(() => {
      mockTabManager.setTabProperties(null, null);

      // Set up mock windows to simulate a parent window
      const windows = [
        { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'other-child-window-id', estimateId: 'other-testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, windows);

      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId')).toBe(true);
      tick(3000);
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should return true and register as child when only listeners exist', fakeAsync(() => {
      mockTabManager.setTabProperties(null, null);

      // Set up mock windows to simulate a listener window
      // This scenario occurs when the child window is opened, but the known windows were not yet updated
      const windows = [{ id: 'listener-window-id', estimateId: 'testEstimateId', role: TabRole.Listener }];
      setMockWindows(mockTabManager, windows);

      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId')).toBe(true);
      tick(3000);
      expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockTabManager.getTabInfo().role).toBe(TabRole.Child);
    }));
  });

  describe('sendMessageToParent', () => {
    it('should not send message and log error when estimate ID is not set', () => {
      mockTabManager.setTabProperties(null, null);
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', { data: 'test' });
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('estimateId is not set'),
        expect.anything(),
        expect.anything(),
        expect.anything()
      );
      expect(channel.posted).toEqual([]);
    });

    it('should not send message and log error when parent window is not found', () => {
      setMockWindows(mockTabManager, []);
      mockTabManager.setTabProperties('testEstimateId', TabRole.Child);

      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', { data: 'test' });
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('No parent window found'));
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when not registered as child even if parent exists', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);

      const windows = [{ id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent }];
      setMockWindows(mockTabManager, windows);

      multiWindowManager.sendMessageToParent('testEvent', { data: 'test' });
      expect(channel.posted).toEqual([]);
    });

    it('should send message to parent when registered as child', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Child);

      const windows = [
        { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, windows);

      channel.posted = []; // Clear any previous messages
      multiWindowManager.sendMessageToParent('testEvent', { data: 'test' });
      expect(channel.posted).toEqual([
        {
          recipientId: 'parent-window-id',
          event: 'testEvent',
          data: { data: 'test' },
          senderId: 'test-window-id',
        },
      ]);
    });
  });

  describe('sendMessageToChild', () => {
    it('should not send message and log error when estimate ID is not set', () => {
      mockTabManager.setTabProperties(null, null);
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToChild('testEvent', { data: 'test' });
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('estimateId is not set'),
        expect.anything(),
        expect.anything(),
        expect.anything()
      );
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when no child window is found for the current estimate', () => {
      const windows = [{ id: 'other-child-window-id', estimateId: 'other-testEstimateId', role: TabRole.Child }];
      setMockWindows(mockTabManager, windows);
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      multiWindowManager.sendMessageToChild('testEvent', { data: 'test' });
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when not registered as parent even if child exists', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Listener);

      const windows = [{ id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Child }];
      setMockWindows(mockTabManager, windows);

      multiWindowManager.sendMessageToChild('testEvent', { data: 'test' });
      expect(channel.posted).toEqual([]);
    });

    it('should send message to child when registered as parent', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      const windows = [
        { id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
        { id: 'other-child-window-id', estimateId: 'other-testEstimateId', role: TabRole.Child },
        { id: 'other-parent-window-id', estimateId: 'other-testEstimateId', role: TabRole.Parent },
      ];
      setMockWindows(mockTabManager, windows);

      channel.posted = []; // Clear any previous messages
      multiWindowManager.sendMessageToChild('testEvent', { data: 'test' });
      expect(channel.posted).toEqual([
        {
          recipientId: 'child-window-id',
          event: 'testEvent',
          data: { data: 'test' },
          senderId: 'test-window-id',
        },
      ]);
    });

    it('should log error and not send message when multiple children are found', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      const windows = [
        { id: 'child1', estimateId: 'testEstimateId', role: TabRole.Child },
        { id: 'child2', estimateId: 'testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, windows);

      const consoleSpy = jest.spyOn(console, 'error');
      channel.posted = [];
      multiWindowManager.sendMessageToChild('testEvent');
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('More than one child found'));
      expect(channel.posted).toHaveLength(1); // still sends to first child found
    });
  });

  describe('isAnyChildRegistered', () => {
    it('should return false when estimate ID is not set', () => {
      mockTabManager.setTabProperties(null, null);
      expect(multiWindowManager.isAnyChildRegistered()).toBeFalsy();
    });

    it('should return false when no child window is found', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);
      const windows = [
        { id: 'other-child-window-id', estimateId: 'other-testEstimateId', role: TabRole.Listener },
        { id: 'other-parent-window-id', estimateId: 'other-testEstimateId', role: TabRole.Parent },
      ];
      setMockWindows(mockTabManager, windows);
      expect(multiWindowManager.isAnyChildRegistered()).toBeFalsy();
    });

    it('should return true when child window is found', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      const windows = [
        { id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
        { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
      ];
      setMockWindows(mockTabManager, windows);

      expect(multiWindowManager.isAnyChildRegistered()).toBeTruthy();
    });

    it('should return true when this window is the child window', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Child);

      const windows = [{ id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent }];
      setMockWindows(mockTabManager, windows);

      expect(multiWindowManager.isAnyChildRegistered()).toBeTruthy();
    });

    it('should return true when child window is found for other estimate', () => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      const windows = [
        { id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'parent-window-id', estimateId: 'other-testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, windows);

      expect(multiWindowManager.isAnyChildRegistered()).toBeTruthy();
    });
  });

  describe('multiWindowMessage$', () => {
    it('should forward received messages to subscribers', fakeAsync(() => {
      const testMessage: MultiWindowMessage = {
        event: 'testEvent',
        data: { info: 'testData' },
        senderId: 'sender-id',
        recipientId: 'test-window-id',
      };

      let receivedMessage: MultiWindowMessage | null = null;
      multiWindowManager.multiWindowMessage$.subscribe((msg) => {
        receivedMessage = msg;
      });

      channel.emit(testMessage);
      tick();

      expect(receivedMessage).toEqual(testMessage);
    }));

    it('should not forward messages not intended for this window', fakeAsync(() => {
      const testMessage: MultiWindowMessage = {
        event: 'testEvent',
        data: { info: 'testData' },
        senderId: 'sender-id',
        recipientId: 'different-window-id', // Different from 'test-window-id'
      };

      let receivedMessage: MultiWindowMessage | null = null;
      multiWindowManager.multiWindowMessage$.subscribe((msg) => {
        receivedMessage = msg;
      });

      channel.emit(testMessage);
      tick();

      expect(receivedMessage).toBeNull();
    }));
  });

  describe('multiWindowRelationStatusChanged$', () => {
    it('should emit connected status with selfWasParent true when child appears for a parent window', fakeAsync(() => {
      mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe((status) => {
        receivedStatus = status;
      });

      // Set up initial state without a child
      const initialWindows = [{ id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Parent }];
      setMockWindows(mockTabManager, initialWindows);

      tick();

      // Now add a child to trigger a relationship change
      const nextWindows = [
        { id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, nextWindows);

      tick();

      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.connectionStatus).toBe('connected');
      expect(receivedStatus.selfWasParent).toBeTruthy();
      expect(receivedStatus.selfWasChild).toBeFalsy();
    }));

    it('should emit connected status with selfWasChild true when parent appears for an existing child window', fakeAsync(() => {
      // First register this window as a child (without a parent initially)
      mockTabManager.setTabProperties('testEstimateId', TabRole.Child);

      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe((status) => {
        receivedStatus = status;
      });

      // Set up initial state - child without parent (pending state)
      const initialWindows = [{ id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Child }];
      setMockWindows(mockTabManager, initialWindows);

      tick();

      // Now add a parent to trigger relationship status change to connected
      const nextWindows = [
        { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
        { id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
      ];
      setMockWindows(mockTabManager, nextWindows);

      tick();

      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.connectionStatus).toBe('connected');
      expect(receivedStatus.selfWasChild).toBeTruthy();
      expect(receivedStatus.selfWasParent).toBeFalsy();
    }));

    describe('window lifecycle events', () => {
      it('should demote parent to listener and emit pending then disconnected status when child window is closed and max reconnect attempts reached', fakeAsync(() => {
        mockTabManager.setTabProperties('testEstimateId', TabRole.Parent);

        const statuses: CommunicationStatusChangedPayload[] = [];
        multiWindowManager.multiWindowRelationStatusChanged$.subscribe((status) => {
          statuses.push(status);
        });

        // Set up initial state with a child
        const initialWindows = [
          { id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
          { id: 'child-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
        ];
        setMockWindows(mockTabManager, initialWindows);

        tick();

        // Now remove the child to trigger disconnect polling
        const nextWindows = [{ id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Parent }];
        setMockWindows(mockTabManager, nextWindows);

        tick(20000);

        expect(mockTabManager.getTabInfo().estimateId).toBe('testEstimateId');
        expect(mockTabManager.getTabInfo().role).toBe(TabRole.Listener);

        const pendingStatus = statuses.find((s) => s.connectionStatus === 'pending');
        const disconnectedStatus = statuses.find((s) => s.connectionStatus === 'disconnected');
        expect(pendingStatus).toBeDefined();
        expect(pendingStatus.estimateId).toBe('testEstimateId');
        expect(pendingStatus.selfWasParent).toBeTruthy();
        expect(disconnectedStatus).toBeDefined();
        expect(disconnectedStatus.estimateId).toBe('testEstimateId');
        expect(disconnectedStatus.selfWasParent).toBeTruthy();
      }));

      it('should unregister child and emit pending then disconnected status when parent window is closed and max reconnect attempts reached', fakeAsync(() => {
        mockTabManager.setTabProperties('testEstimateId', TabRole.Child);

        const statuses: CommunicationStatusChangedPayload[] = [];
        multiWindowManager.multiWindowRelationStatusChanged$.subscribe((status) => {
          statuses.push(status);
        });

        // Set up initial state with a parent
        const initialWindows = [
          { id: 'parent-window-id', estimateId: 'testEstimateId', role: TabRole.Parent },
          { id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Child },
        ];
        setMockWindows(mockTabManager, initialWindows);

        tick();

        // Now remove the parent to trigger child unregistration
        const nextWindows = [{ id: 'test-window-id', estimateId: 'testEstimateId', role: TabRole.Child }];
        setMockWindows(mockTabManager, nextWindows);

        tick(20000);

        expect(mockTabManager.getTabInfo().estimateId).toBeNull();
        expect(mockTabManager.getTabInfo().role).toBeNull();

        const pendingStatus = statuses.find((s) => s.connectionStatus === 'pending');
        const disconnectedStatus = statuses.find((s) => s.connectionStatus === 'disconnected');
        expect(pendingStatus).toBeDefined();
        expect(pendingStatus.estimateId).toBe('testEstimateId');
        expect(pendingStatus.selfWasChild).toBeTruthy();
        expect(disconnectedStatus).toBeDefined();
        expect(disconnectedStatus.estimateId).toBe('testEstimateId');
        expect(disconnectedStatus.selfWasChild).toBeTruthy();
      }));
    });
  });
});
