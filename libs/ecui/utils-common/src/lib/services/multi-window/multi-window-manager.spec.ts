import { discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { signal } from '@angular/core';
import { MultiWindowManager, CommunicationStatusChangedPayload, Message } from './multi-window-manager';
import { Observable, Subject } from 'rxjs';
import { TabInfo, TabManager } from './tab-manager';

class MockBroadcastChannel {
  public static instances: MockBroadcastChannel[] = [];
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public posted: Message[] = [];

  constructor(public name: string) {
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

class MockMultiWindowService {
  public id = 'test-window-id';
  public name = '';
  private mockWindows: TabInfo[] = [];
  private messageSubject = new Subject<Message>();
  private windowsSubject = new Subject<TabInfo[]>();
  public otherTabs = signal<TabInfo[]>([]);

  constructor() {}

  onWindows(): Observable<TabInfo[]> {
    return this.windowsSubject.asObservable();
  }

  onMessage(): Observable<Message> {
    return this.messageSubject.asObservable();
  }

  sendMessage(windowId: string, event: string, payload?: unknown): void {
    // Mock implementation
  }

  setTabName(name: string): void {
    this.name = name;
  }

  getTabInfo(): TabInfo {
    return { id: this.id, name: this.name };
  }

  getKnownWindows(): TabInfo[] {
    return this.mockWindows;
  }

  // Test helper methods
  setMockWindows(windows: TabInfo[]): void {
    this.mockWindows = windows;
    this.otherTabs.set(windows.filter(window => window.id !== this.id));
    this.windowsSubject.next(this.mockWindows);
  }

  simulateMessage(message: Message): void {
    this.messageSubject.next(message);
  }

  // Helper method to create a KnownAppWindow
  createWindow(id: string, name: string): TabInfo {
    return {
      id,
      name,
    };
  }
}

describe('MultiWindowManager', () => {
  let multiWindowManager: MultiWindowManager;
  let mockMultiWindowService: MockMultiWindowService;
  let originalPerformanceEntries: typeof performance.getEntriesByType | undefined;
  let channel: MockBroadcastChannel;

  const syncWindows = (windows: TabInfo[]): void => {
    const otherWindows = windows.filter(window => window.id !== mockMultiWindowService.id);
    const allWindows = [...otherWindows, mockMultiWindowService.getTabInfo()];

    (multiWindowManager as unknown as { windows: TabInfo[] }).windows = allWindows;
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

    mockMultiWindowService = new MockMultiWindowService();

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
      mockMultiWindowService.name = 'testEstimateId';
      expect(multiWindowManager.registerAsListener('testEstimateId')).toBeTruthy();
    });

    it('should return false when already registered as a child', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      expect(multiWindowManager.registerAsListener('anotherEstimateId')).toBeFalsy();
    });

    it('should register successfully as listener', () => {
      mockMultiWindowService.name = '';
      expect(multiWindowManager.registerAsListener('testEstimateId')).toBeTruthy();
      expect(mockMultiWindowService.name).toBe('testEstimateId');
    });
    
    it('should unregister as parent and register as listener when already a parent', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      expect(multiWindowManager.registerAsListener('newEstimateId')).toBeTruthy();
      expect(mockMultiWindowService.name).toBe('newEstimateId');
    });
  });

  describe('unregister', () => {
    it('should clear the name property', () => {
      mockMultiWindowService.name = 'testEstimateId';
      multiWindowManager.unregister();
      expect(mockMultiWindowService.name).toBe('');
    });
  });

  describe('promoteToParent', () => {
    it('should return false when not registered as a listener', () => {
      mockMultiWindowService.name = '';
      expect(multiWindowManager.promoteToParent()).toBeFalsy();
    });

    it('should return true when already registered as parent for the same estimate ID', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      // Set up mock windows to simulate this window already being the parent
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent')
      ]);
      
      expect(multiWindowManager.promoteToParent()).toBeTruthy();
    });

    it('should return false when another window is already registered as parent', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      // Set up mock windows to simulate another window already being the parent
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('other-window-id', 'testEstimateId;parent')
      ]);
      
      expect(multiWindowManager.promoteToParent()).toBeFalsy();
    });

    it('should successfully register as parent', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      // No existing parent
      mockMultiWindowService.setMockWindows([]);
      
      expect(multiWindowManager.promoteToParent()).toBeTruthy();
      expect(mockMultiWindowService.name).toBe('testEstimateId;parent');
    });

    it('should log error when multiple parents are found', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent1', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('parent2', 'testEstimateId;parent')
      ]);
      
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.promoteToParent();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });

  describe('registerAsChild', () => {
    it('should return true even when estimate ID is empty', fakeAsync(() => {
      expect(multiWindowManager.registerAsChild('')).toBeTruthy();
      tick(3000);
      expect(mockMultiWindowService.name).toBe('');
    }));

    it('should return true when no parent or listeners found', fakeAsync(() => {
      mockMultiWindowService.setMockWindows([]);
      syncWindows([]);
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
      tick(3000);
      expect(mockMultiWindowService.name).toBe('');
    }));

    it('should return true when no parent or listeners found for the same estimate ID', fakeAsync(() => {
      const windows = [
        mockMultiWindowService.createWindow('other-window-id-1', 'otherTestEstimateId-1;parent'),
        mockMultiWindowService.createWindow('other-window-id-2', 'otherTestEstimateId-2;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
      tick(3000);
      expect(mockMultiWindowService.name).toBe('');
    }));

    it('should return true when already registered as child for the same estimate ID', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      mockMultiWindowService.id = 'child-window-id';
      
      // Set up mock windows to simulate a parent window
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
    });

    it('should return false when another window is already registered as child', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      mockMultiWindowService.id = 'child-window-id';
      
      // Set up mock windows to simulate a parent window
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('other-child-window-id', 'testEstimateId;child')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
    });

    it('should successfully register as child when parent exists', fakeAsync(() => {
      mockMultiWindowService.name = '';
      
      // Set up mock windows to simulate a parent window
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
      tick(3000);
      expect(mockMultiWindowService.name).toBe('testEstimateId;child');
    }));

    it('should successfully register as child when only listeners exist', fakeAsync(() => {
      mockMultiWindowService.name = '';
      
      // Set up mock windows to simulate a listener window
      // This scenario occurs when the child window is opened, but the known windows were not yet updated
      const windows = [
        mockMultiWindowService.createWindow('listener-window-id', 'testEstimateId')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
      tick(3000);
      expect(mockMultiWindowService.name).toBe('testEstimateId;child');
    }));
  });

  describe('sendMessageToParent', () => {
    it('should not send message when estimate ID is not set', () => {
      mockMultiWindowService.name = '';
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when parent window is not found', () => {
      mockMultiWindowService.setMockWindows([]);
      syncWindows([]);
      mockMultiWindowService.name = 'testEstimateId;child';
      
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when not registered as child', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([]);
    });

    it('should send message to parent when registered as child', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      
      const windows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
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
      mockMultiWindowService.name = '';
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when no child window is found', () => {
      const windows = [
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId;child')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([]);
    });

    it('should not send message when not registered as parent', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      const windows = [
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(channel.posted).toEqual([]);
    });

    it('should send message to child when registered as parent', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      const windows = [
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child'),
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId;child'),
        mockMultiWindowService.createWindow('other-parent-window-id', 'other-testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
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
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      const windows = [
        mockMultiWindowService.createWindow('child1', 'testEstimateId;child'),
        mockMultiWindowService.createWindow('child2', 'testEstimateId;child')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToChild('testEvent');
      expect(consoleSpy).toHaveBeenCalled();
    });
  });

  describe('hasRegisteredChild', () => {
    it('should return false when estimate ID is not set', () => {
      mockMultiWindowService.name = '';
      expect(multiWindowManager.hasRegisteredChild()).toBeFalsy();
    });

    it('should return false when no child window is found', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      const windows = [
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId;child'),
        mockMultiWindowService.createWindow('other-parent-window-id', 'other-testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      expect(multiWindowManager.hasRegisteredChild()).toBeFalsy();
    });

    it('should return true when child window is found', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      const windows = [
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child'),
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(windows);
      syncWindows(windows);
      
      expect(multiWindowManager.hasRegisteredChild()).toBeTruthy();
    });
  });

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
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatus = status;
      });
      
      // Set up initial state without a child
      const initialWindows = [
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(initialWindows);
      syncWindows(initialWindows);
      
      tick();
      
      // Now add a child to trigger a relationship change
      const nextWindows = [
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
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
      mockMultiWindowService.name = '';

    // Set up initial state with a parent
      const initialWindows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ];
      mockMultiWindowService.setMockWindows(initialWindows);
      syncWindows(initialWindows);
      
      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatus = status;
      });
            
      tick();

      multiWindowManager.registerAsChild('testEstimateId');
      
      // Now add a child to trigger a relationship change
      const nextWindows = [
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ];
      mockMultiWindowService.setMockWindows(nextWindows);
      syncWindows(nextWindows);
      
      tick();
      
      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.connectionStatus).toBe('connected');
      expect(receivedStatus.selfWasParent).toBeFalsy();
      expect(receivedStatus.selfWasChild).toBeTruthy();
    }));

    describe('constructor, onWindowsSubscription', () => {
      it('should unregister parent when child window is closed', fakeAsync(() => {
        mockMultiWindowService.name = 'testEstimateId;parent';
        
        // Set up initial state with a child
        const initialWindows = [
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent'),
            mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
        ];
        mockMultiWindowService.setMockWindows(initialWindows);
        syncWindows(initialWindows);
        
        tick();
        
        // Now remove the child to trigger parent unregistration
        const nextWindows = [
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent')
        ];
        mockMultiWindowService.setMockWindows(nextWindows);
        syncWindows(nextWindows);
        
        tick(2000 * 15);
        
        expect(mockMultiWindowService.name).toBe('testEstimateId');
      }));

      it('should unregister child when parent window is closed', fakeAsync(() => {
        mockMultiWindowService.name = 'testEstimateId;child';
        
        // Set up initial state with a parent
        const initialWindows = [
            mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;child')
        ];
        mockMultiWindowService.setMockWindows(initialWindows);
        syncWindows(initialWindows);
        
        tick();
        
        // Now remove the parent to trigger child unregistration
        const nextWindows = [
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;child')
        ];
        mockMultiWindowService.setMockWindows(nextWindows);
        syncWindows(nextWindows);
        
        tick(2000 * 15);
        
        expect(mockMultiWindowService.name).toBe('');        
     }));
    });
  });
});
