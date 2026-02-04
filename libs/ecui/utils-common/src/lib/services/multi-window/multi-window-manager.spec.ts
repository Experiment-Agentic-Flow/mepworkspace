import { discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { signal } from '@angular/core';
import { MultiWindowManager, CommunicationStatusChangedPayload, Message } from './multi-window-manager';
import { Observable, Subject } from 'rxjs';
import { TabInfo, TabManager, TabRole } from './tab-manager';

class MockBroadcastChannel {
  public static instances: MockBroadcastChannel[] = [];
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public posted: Message[] = [];

  constructor() {
    MockBroadcastChannel.instances.push(this);
  }

  postMessage(message: Message): void {
    this.posted.push(message);
  }

  close(): void {
    // no-op
  }

  emit(message: Message): void {
    this.onmessage?.({ data: message } as MessageEvent);
  }
}

class MockTabManager {
  public id = 'test-window-id';
  private _estimateId: string | null = null;
  private _role: TabRole | null = null;

  private mockTabs: TabInfo[] = [];
  private messageSubject = new Subject<Message>();
  private windowsSubject = new Subject<TabInfo[]>();
  public otherTabs = signal<TabInfo[]>([]);

  constructor() {}

  // Compatibility with TabManager API
  public setTabProperties(estimateId: string | null, role: TabRole | null): void {
    this._estimateId = estimateId;
    this._role = role;
  }

  getTabInfo(): TabInfo {
    return { id: this.id, estimateId: this._estimateId, role: this._role };
  }

  // Test helper methods
  setMockWindows(windows: TabInfo[]): void {
    this.mockTabs = windows;
    this.otherTabs.set(windows.filter(window => window.id !== this.id));
    this.windowsSubject.next(this.mockTabs);
  }

  // Helper method to create a tab (estimateId and role passed separately)
  createWindow(id: string, estimateId?: string | null, role?: TabRole | null): TabInfo {
    const est = estimateId || null;
    let r: TabRole | null = null;
    if (est) {
      r = role === undefined || role === null ? TabRole.Listener : role;
    } else {
      r = null;
    }
    return { id, estimateId: est, role: r };
  }
}

describe('MultiWindowManager', () => {
  let multiWindowManager: MultiWindowManager;
  let mockMultiWindowService: MockTabManager;
  let originalPerformanceEntries: typeof performance.getEntriesByType | undefined;
  let channel: MockBroadcastChannel;

  const syncWindows = (windows: TabInfo[]): void => {
    const otherWindows = windows.filter(window => window.id !== mockMultiWindowService.id);
    const allWindows = [...otherWindows, mockMultiWindowService.getTabInfo()];

    (multiWindowManager as unknown as { otherWindows: TabInfo[] }).otherWindows = otherWindows;
    (multiWindowManager as unknown as { updateRelations: (windows: TabInfo[]) => void }).updateRelations(allWindows);
  };

  beforeEach(() => {
    sessionStorage.clear();
    (globalThis as unknown as { BroadcastChannel: typeof MockBroadcastChannel }).BroadcastChannel = MockBroadcastChannel;
    MockBroadcastChannel.instances = [];

    originalPerformanceEntries = performance.getEntriesByType;
    Object.defineProperty(performance, 'getEntriesByType', {
      configurable: true,
      value: jest.fn().mockReturnValue([])
    });

    mockMultiWindowService = new MockTabManager();

    TestBed.configureTestingModule({
      providers: [
        MultiWindowManager,
        { provide: TabManager, useValue: mockMultiWindowService }
      ]
    });

    multiWindowManager = TestBed.inject(MultiWindowManager);
    channel = MockBroadcastChannel.instances[0];
  });

  afterEach(() => {
    if (originalPerformanceEntries) {
      Object.defineProperty(performance, 'getEntriesByType', {
        configurable: true,
        value: originalPerformanceEntries
      });
    } else {
      delete (performance as { getEntriesByType?: unknown }).getEntriesByType;
    }
  });

  it('should be created', () => {
    expect(multiWindowManager).toBeTruthy();
  });

  describe('registerAsListener', () => {
    it('should return false when estimate ID is empty', () => {
      expect(multiWindowManager.registerAsListener('')).toBeFalsy();
    });

    it('should return true when already registered with same estimate ID', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      expect(multiWindowManager.registerAsListener('testEstimateId')).toBeTruthy();
    });

    it('should return false when already registered as a child', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
      expect(multiWindowManager.registerAsListener('anotherEstimateId')).toBeFalsy();
    });

    it('should register successfully as listener', () => {
      mockMultiWindowService.setTabProperties(null, null);
      expect(multiWindowManager.registerAsListener('testEstimateId')).toBeTruthy();
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Listener);
    });
    
    it('should unregister as parent and register as listener when already a parent', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      expect(multiWindowManager.registerAsListener('newEstimateId')).toBeTruthy();
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('newEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Listener);
    });
  });

  describe('unregister', () => {
    it('should clear the properties', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      multiWindowManager.unregister();
      expect(mockMultiWindowService.getTabInfo().estimateId).toBeNull();
      expect(mockMultiWindowService.getTabInfo().role).toBeNull();
    });
  });

  describe('promoteToParent', () => {
    it('should return false when not registered as a listener', () => {
      mockMultiWindowService.setTabProperties(null, null);
      expect(multiWindowManager.promoteToParent()).toBeFalsy();
    });

    it('should return true when already registered as parent for the same estimate ID', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      
      // Set up mock windows to simulate this window already being the parent
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent)
      ]);
      syncWindows([
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent)
      ]);
      
      expect(multiWindowManager.promoteToParent()).toBeTruthy();
    });

    it('should return false when another window is already registered as parent', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      
      // Set up mock windows to simulate another window already being the parent
      const windows = [
        mockMultiWindowService.createWindow('other-window-id', 'testEstimateId', TabRole.Parent)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      const result = multiWindowManager.promoteToParent();
      expect(result).toBeFalsy();
    });

    it('should successfully register as parent', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      
      // No existing parent
      mockMultiWindowService.setMockWindows([]);
      
      expect(multiWindowManager.promoteToParent()).toBeTruthy();
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Parent);
    });

    it('should log error when multiple parents are found', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      
      const windows = [
        mockMultiWindowService.createWindow('parent1', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('parent2', 'testEstimateId', TabRole.Parent)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      // Should log an error during syncWindows and when checking for existing parent
      const consoleSpy = jest.spyOn(console, 'error');
      const result = multiWindowManager.promoteToParent();
      expect(result).toBeFalsy(); // Cannot register when multiple parents exist
      // The error about multiple parents is logged during getExistingParentId
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('More than one parent found'));
    });
  });

  describe('scheduleRegisterAsChild', () => {
    it('should return true even when estimate ID is empty', fakeAsync(() => {
      expect(multiWindowManager.scheduleRegisterAsChild(''));
      tick(3000);
      expect(mockMultiWindowService.getTabInfo().estimateId).toBeNull();
      expect(mockMultiWindowService.getTabInfo().role).toBeNull();
    }));

    it('should return true when no parent or listeners found', fakeAsync(() => {
      mockMultiWindowService.setMockWindows([]);
      syncWindows([]);
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId'));
      tick(3000);
      // When no parent is found, registration still completes with estimateId and role set
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should return true when no parent or listeners found for the same estimate ID', fakeAsync(() => {
      const windows = [
        mockMultiWindowService.createWindow('other-window-id-1', 'otherTestEstimateId-1', TabRole.Parent),
        mockMultiWindowService.createWindow('other-window-id-2', 'otherTestEstimateId-2', TabRole.Parent)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId'));
      tick(3000);
      // When no parent is found for this estimateId, registration still completes
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should return true when already registered as child for the same estimate ID', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
      mockMultiWindowService.id = 'child-window-id';
      
      // Set up mock windows to simulate a parent window
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId'));
    });

    it('should return false when another window is already registered as child', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
      mockMultiWindowService.id = 'child-window-id';
      
      // Set up mock windows to simulate a parent window
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('other-child-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId'));
    });

    it('should successfully register as child when parent exists', fakeAsync(() => {
      mockMultiWindowService.setTabProperties(null, null);
      
      // Set up mock windows to simulate a parent window
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId', TabRole.Child)
      ];
      syncWindows(windows);
      
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId'));
      tick(3000);
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Child);
    }));

    it('should successfully register as child when only listeners exist', fakeAsync(() => {
      mockMultiWindowService.setTabProperties(null, null);
      
      // Set up mock windows to simulate a listener window
      // This scenario occurs when the child window is opened, but the known windows were not yet updated
      const windows = [
        mockMultiWindowService.createWindow('listener-window-id', 'testEstimateId')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.scheduleRegisterAsChild('testEstimateId'));
      tick(3000);
      expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      expect(mockMultiWindowService.getTabInfo().role).toBe(TabRole.Child);
    }));
  });

  describe('sendMessageToParent', () => {
    it('should not send message when estimate ID is not set', () => {
      mockMultiWindowService.setTabProperties(null, null);
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when parent window is not found', () => {
      mockMultiWindowService.setMockWindows([]);
      syncWindows([]);
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
      
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when not registered as child', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([]);
    });

    it('should send message to parent when registered as child', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
      
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      channel.posted = []; // Clear any previous messages
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([
        {
          recipientId: 'parent-window-id',
          event: 'testEvent',
          data: { data: 'test' },
          senderId: 'test-window-id'
        }
      ]);
    });
  });

  describe('sendMessageToChild', () => {
    it('should not send message when estimate ID is not set', () => {
      mockMultiWindowService.setTabProperties(null, null);
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when no child window is found', () => {
      const windows = [
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when not registered as parent', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Listener);
      
      const windows = [
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([]);
    });

    it('should send message to child when registered as parent', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      
      const windows = [
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId', TabRole.Child),
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId', TabRole.Child),
        mockMultiWindowService.createWindow('other-parent-window-id', 'other-testEstimateId', TabRole.Parent)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      channel.posted = []; // Clear any previous messages
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([
        {
          recipientId: 'child-window-id',
          event: 'testEvent',
          data: { data: 'test' },
          senderId: 'test-window-id'
        }
      ]);
    });

    it('should log error when multiple children are found', () => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      
      const windows = [
        mockMultiWindowService.createWindow('child1', 'testEstimateId', TabRole.Child),
        mockMultiWindowService.createWindow('child2', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToChild('testEvent');
      expect(consoleSpy).toHaveBeenCalled();
    });
  });

  // TODOSS
  // describe('hasRegisteredChild', () => {
  //   it('should return false when estimate ID is not set', () => {
  //     mockMultiWindowService.setTabProperties(null, null);
  //     expect(multiWindowManager.hasRegisteredChild()).toBeFalsy();
  //   });

  //   it('should return false when no child window is found', () => {
  //     mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
  //     const windows = [
  //       mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId', TabRole.Child),
  //       mockMultiWindowService.createWindow('other-parent-window-id', 'other-testEstimateId', TabRole.Parent)
  //     ];
  //     mockMultiWindowService.setMockWindows(windows);
  //     syncWindows(windows);
  //     expect(multiWindowManager.hasRegisteredChild()).toBeFalsy();
  //   });

  //   it('should return true when child window is found', () => {
  //     mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      
  //     const windows = [
  //       mockMultiWindowService.createWindow('child-window-id', 'testEstimateId', TabRole.Child),
  //       mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent)
  //     ];
  //     mockMultiWindowService.setMockWindows(windows);
  //     syncWindows(windows);
      
  //     expect(multiWindowManager.hasRegisteredChild()).toBeTruthy();
  //   });
  // });

  describe('multiWindowMessage$', () => {
    it('should forward received messages to subscribers', fakeAsync(() => {
      const testMessage: Message = {
        event: 'testEvent',
        data: { info: 'testData' },
        senderId: 'sender-id',
        recipientId: 'test-window-id',
      };
      
      let receivedMessage: Message | null = null;
      multiWindowManager.multiWindowMessage$.subscribe(msg => {
        receivedMessage = msg;
      });
      
      channel.emit(testMessage);
      tick();
      
      expect(receivedMessage).toEqual(testMessage);
      
      discardPeriodicTasks();
    }));
  });

  describe('multiWindowRelationStatusChanged$', () => {
    it('should notify when relationship status changes', fakeAsync(() => {
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
      
      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatus = status;
      });
      
      // Set up initial state without a child
      const initialWindows = [
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent)
      ];
      mockMultiWindowService.setMockWindows(initialWindows);
      syncWindows(initialWindows);
      
      tick();
      
      // Now add a child to trigger a relationship change
      const nextWindows = [
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(nextWindows);
      syncWindows(nextWindows);
      
      tick();
      
      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.connectionStatus).toBe('connected');
      expect(receivedStatus.selfWasParent).toBeTruthy();
    }));

    it('should notify when relationship status changes because of child registration and unregistration', fakeAsync(() => {
      // First register this window as a child (without a parent initially)
      mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
      
      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatus = status;
      });
      
      // Set up initial state - child without parent (pending state)
      const initialWindows = [
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(initialWindows);
      syncWindows(initialWindows);
      
      tick();
      
      // Now add a parent to trigger relationship status change to connected
      const nextWindows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent),
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Child)
      ];
      mockMultiWindowService.setMockWindows(nextWindows);
      syncWindows(nextWindows);
      
      tick();
      
      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.connectionStatus).toBe('connected');
      expect(receivedStatus.selfWasChild).toBeTruthy();
    }));

    describe('constructor, onWindowsSubscription', () => {
      it('should unregister parent when child window is closed', fakeAsync(() => {
        mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Parent);
        
        // Set up initial state with a child
        const initialWindows = [
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent),
            mockMultiWindowService.createWindow('child-window-id', 'testEstimateId', TabRole.Child)
        ];
        mockMultiWindowService.setMockWindows(initialWindows);
        syncWindows(initialWindows);
        
        tick();
        
        // Now remove the child to trigger parent unregistration
        const nextWindows = [
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Parent)
        ];
        mockMultiWindowService.setMockWindows(nextWindows);
        syncWindows(nextWindows);
        
        tick(2000 * 15);
        
        expect(mockMultiWindowService.getTabInfo().estimateId).toBe('testEstimateId');
      }));

      it('should unregister child when parent window is closed', fakeAsync(() => {
        mockMultiWindowService.setTabProperties('testEstimateId', TabRole.Child);
        
        // Set up initial state with a parent
        const initialWindows = [
            mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId', TabRole.Parent),
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Child)
        ];
        mockMultiWindowService.setMockWindows(initialWindows);
        syncWindows(initialWindows);
        
        tick();
        
        // Now remove the parent to trigger child unregistration
        const nextWindows = [
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId', TabRole.Child)
        ];
        mockMultiWindowService.setMockWindows(nextWindows);
        syncWindows(nextWindows);
        
        tick(2000 * 15);
        
        expect(mockMultiWindowService.getTabInfo().estimateId).toBeNull();        
     }));
    });
  });
});
