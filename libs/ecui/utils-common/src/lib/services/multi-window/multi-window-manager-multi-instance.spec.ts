import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MultiWindowManager, CommunicationStatusChangedPayload } from './multi-window-manager';
import { MockMultiWindowService } from './mock-multi-window-service';
import { InjectionToken } from '@angular/core';
import { TabInfo, TabManager } from './tab-manager';

jest.mock('uuid', () => ({
  v4: () => 'test-uuid'
}));

class MockBroadcastChannel {
  public onmessage: ((event: MessageEvent) => void) | null = null;

  constructor(public name: string) {}

  postMessage(): void {
    // no-op
  }

  close(): void {
    // no-op
  }
}

const PARENT_SERVICE_1 = new InjectionToken<MockMultiWindowService>('ParentService1');
const CHILD_SERVICE_1 = new InjectionToken<MockMultiWindowService>('ChildService1');
const PARENT_SERVICE_2 = new InjectionToken<MockMultiWindowService>('ParentService2');
const CHILD_SERVICE_2 = new InjectionToken<MockMultiWindowService>('ChildService2');


describe('MultiWindowManager Multi Instance', () => {
  let multiWindowManagerParent1: MultiWindowManager;
  let multiWindowManagerChild1: MultiWindowManager;
  let multiWindowManagerParent2: MultiWindowManager;
  let multiWindowManagerChild2: MultiWindowManager;

  let originalPerformanceEntries: typeof performance.getEntriesByType | undefined;

  let mockMultiWindowServiceParent1: MockMultiWindowService = new MockMultiWindowService();
  let mockMultiWindowServiceChild1: MockMultiWindowService = new MockMultiWindowService();
  let mockMultiWindowServiceParent2: MockMultiWindowService = new MockMultiWindowService();
  let mockMultiWindowServiceChild2: MockMultiWindowService = new MockMultiWindowService();

  beforeEach(() => {
    sessionStorage.clear();
    (globalThis as unknown as { BroadcastChannel: typeof MockBroadcastChannel }).BroadcastChannel = MockBroadcastChannel;

    originalPerformanceEntries = performance.getEntriesByType;
    Object.defineProperty(performance, 'getEntriesByType', {
      configurable: true,
      value: jest.fn().mockReturnValue([])
    });

    TestBed.configureTestingModule({
      providers: [
        // Provide each mock service with its token
        { provide: PARENT_SERVICE_1, useValue: mockMultiWindowServiceParent1 },
        { provide: CHILD_SERVICE_1, useValue: mockMultiWindowServiceChild1 },
        { provide: PARENT_SERVICE_2, useValue: mockMultiWindowServiceParent2 },
        { provide: CHILD_SERVICE_2, useValue: mockMultiWindowServiceChild2 },

        // Factory providers for each MultiWindowManager
        {
          provide: 'ParentManager1',
          useFactory: (service: MockMultiWindowService) => new MultiWindowManager(service as unknown as TabManager),
          deps: [PARENT_SERVICE_1]
        },
        {
          provide: 'ChildManager1',
          useFactory: (service: MockMultiWindowService) => new MultiWindowManager(service as unknown as TabManager),
          deps: [CHILD_SERVICE_1]
        },
        {
          provide: 'ParentManager2',
          useFactory: (service: MockMultiWindowService) => new MultiWindowManager(service as unknown as TabManager),
          deps: [PARENT_SERVICE_2]
        },
        {
          provide: 'ChildManager2',
          useFactory: (service: MockMultiWindowService) => new MultiWindowManager(service as unknown as TabManager),
          deps: [CHILD_SERVICE_2]
        }
      ]
    });

    // Get the managers from the TestBed
    multiWindowManagerParent1 = TestBed.inject('ParentManager1' as any);
    multiWindowManagerChild1 = TestBed.inject('ChildManager1' as any);
    multiWindowManagerParent2 = TestBed.inject('ParentManager2' as any);
    multiWindowManagerChild2 = TestBed.inject('ChildManager2' as any);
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

  function setMockWindows(windows: TabInfo[]): void {
    const knownWindows: TabInfo[] = windows.map(win => ({
      id: win.id,
      name: win.name,
      stalled: false,
      self: false,
      heartbeat: Date.now()
    }));

    mockMultiWindowServiceParent1.setMockWindows(knownWindows);
    mockMultiWindowServiceChild1.setMockWindows(knownWindows);
    mockMultiWindowServiceParent2.setMockWindows(knownWindows);
    mockMultiWindowServiceChild2.setMockWindows(knownWindows);
  }

  describe('multiWindowRelationStatusChanged$', () => {
    const parent1WindowId = 'parent1-window-id';
    const child1WindowId = 'child1-window-id';
    const parent2WindowId = 'parent2-window-id';
    const child2WindowId = 'child2-window-id';

    it('should notify when relationship status changes', fakeAsync(() => {      
      let receivedStatusParent1: CommunicationStatusChangedPayload | null = null;
      let receivedStatusParent2: CommunicationStatusChangedPayload | null = null;
      let receivedStatusChild1: CommunicationStatusChangedPayload | null = null;
      let receivedStatusChild2: CommunicationStatusChangedPayload | null = null;

      mockMultiWindowServiceParent1.id = parent1WindowId;
      mockMultiWindowServiceChild1.id = child1WindowId;
      mockMultiWindowServiceParent2.id = parent2WindowId;
      mockMultiWindowServiceChild2.id = child2WindowId;

      multiWindowManagerParent1.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusParent1 = status;
      });
      multiWindowManagerChild1.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusChild1 = status;
      });
      multiWindowManagerParent2.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusParent2 = status;
      });
      multiWindowManagerChild2.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusChild2 = status;
      });
      
      // Set up initial state without a child
      setMockWindows([]);
      
      tick();

      expect(receivedStatusParent1).toBeNull();
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild1).toBeNull();
      expect(receivedStatusChild2).toBeNull();

      // Register the first relation
      multiWindowManagerParent1.registerAsListener('testEstimateId1');
      setMockWindows([
        {id: parent1WindowId, name: 'testEstimateId1'}
      ]);
      tick();
      expect(receivedStatusParent1).toBeNull();
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild1).toBeNull();
      expect(receivedStatusChild2).toBeNull();

      multiWindowManagerParent1.promoteToParent();
      setMockWindows([
        {id: parent1WindowId, name: 'testEstimateId1;parent'}
      ]);
      tick();
      expect(receivedStatusParent1).toBeNull();
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild1).toBeNull();
      expect(receivedStatusChild2).toBeNull();

      multiWindowManagerChild1.registerAsChild('testEstimateId1');
      setMockWindows([
        {id: parent1WindowId, name: 'testEstimateId1;parent'},
        {id: child1WindowId, name: 'testEstimateId1;child'}
      ]);
      tick();
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild2).toBeNull();

      // Register the second relation
      multiWindowManagerParent2.registerAsListener('testEstimateId2');
      setMockWindows([
        {id: parent1WindowId, name: 'testEstimateId1;parent'},
        {id: child1WindowId, name: 'testEstimateId1;child'},
        {id: parent2WindowId, name: 'testEstimateId2'},
      ]);
      tick();
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild2).toBeNull();

      multiWindowManagerParent2.promoteToParent();
      setMockWindows([
        {id: parent1WindowId, name: 'testEstimateId1;parent'},
        {id: child1WindowId, name: 'testEstimateId1;child'},
        {id: parent2WindowId, name: 'testEstimateId2;parent'},
      ]);
      tick();
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild2).toBeNull();

      multiWindowManagerChild2.registerAsChild('testEstimateId2');
      setMockWindows([
        {id: parent1WindowId, name: 'testEstimateId1;parent'},
        {id: child1WindowId, name: 'testEstimateId1;child'},
        {id: parent2WindowId, name: 'testEstimateId2;parent'},
        {id: child2WindowId, name: 'testEstimateId2;child'},
      ]);
      tick();

      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild2).toEqual({
        estimateId: 'testEstimateId2',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });

      // Break the first relationship by unregistering the parent
      multiWindowManagerParent1.unregister();
      setMockWindows([
        {id: parent1WindowId, name: ''},
        {id: child1WindowId, name: 'testEstimateId1;child'},
        {id: parent2WindowId, name: 'testEstimateId2;parent'},
        {id: child2WindowId, name: 'testEstimateId2;child'},
      ]);
      tick();

      expect(receivedStatusParent1).toEqual({ // There will be no new notification on the parent after it unregistered itself
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: false,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild2).toEqual({
        estimateId: 'testEstimateId2',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });

      // Break the second relationship by unregistering the child
      multiWindowManagerChild2.unregister();
      setMockWindows([
        {id: parent1WindowId, name: ''},
        {id: child1WindowId, name: ''},
        {id: parent2WindowId, name: 'testEstimateId2;parent'},
        {id: child2WindowId, name: ''},
      ]);
      tick();

      expect(receivedStatusParent1).toEqual({ // There will be no new notification on the parent after it unregistered itself
        estimateId: 'testEstimateId1',
        isConnected: true,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        isConnected: false,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        isConnected: false,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild2).toEqual({ // There will be no new notification on the child after it unregistered itself
        estimateId: 'testEstimateId2',
        isConnected: true,
        selfWasParent: false,
        selfWasChild: true,
      });
    }));
  });
});
