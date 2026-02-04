import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MultiWindowManager, CommunicationStatusChangedPayload, ConnectionStatus } from './multi-window-manager';
import { MockTabManager } from './mock-tab-manager';
import { ApplicationRef, InjectionToken } from '@angular/core';
import { TabInfo, TabManager, TabRole } from './tab-manager';

class MockBroadcastChannel {
  public onmessage: ((event: MessageEvent) => void) | null = null;

  constructor() {}

  postMessage(): void {
    // no-op
  }

  close(): void {
    // no-op
  }
}

const PARENT_SERVICE_1 = new InjectionToken<MockTabManager>('ParentService1');
const CHILD_SERVICE_1 = new InjectionToken<MockTabManager>('ChildService1');
const PARENT_SERVICE_2 = new InjectionToken<MockTabManager>('ParentService2');
const PARENT_SERVICE_3 = new InjectionToken<MockTabManager>('ParentService3');


describe('MultiWindowManager Multi Instance', () => {
  let multiWindowManagerParent1: MultiWindowManager;
  let multiWindowManagerChild1: MultiWindowManager;
  let multiWindowManagerParent2: MultiWindowManager;
  let multiWindowManagerParent3: MultiWindowManager;

  let originalPerformanceEntries: typeof performance.getEntriesByType | undefined;

  let mockMultiWindowServiceParent1: MockTabManager = new MockTabManager();
  let mockMultiWindowServiceChild1: MockTabManager = new MockTabManager();
  let mockMultiWindowServiceParent2: MockTabManager = new MockTabManager();
  let mockMultiWindowServiceParent3: MockTabManager = new MockTabManager();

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
        { provide: PARENT_SERVICE_3, useValue: mockMultiWindowServiceParent3 },

        // Factory providers for each MultiWindowManager
        {
          provide: 'ParentManager1',
          useFactory: (service: MockTabManager) => new MultiWindowManager(service as unknown as TabManager),
          deps: [PARENT_SERVICE_1]
        },
        {
          provide: 'ChildManager1',
          useFactory: (service: MockTabManager) => new MultiWindowManager(service as unknown as TabManager),
          deps: [CHILD_SERVICE_1]
        },
        {
          provide: 'ParentManager2',
          useFactory: (service: MockTabManager) => new MultiWindowManager(service as unknown as TabManager),
          deps: [PARENT_SERVICE_2]
        },
        {
          provide: 'ParentManager3',
          useFactory: (service: MockTabManager) => new MultiWindowManager(service as unknown as TabManager),
          deps: [PARENT_SERVICE_3]
        }
      ]
    });

    // Get the managers from the TestBed
    multiWindowManagerParent1 = TestBed.inject('ParentManager1' as any);
    multiWindowManagerChild1 = TestBed.inject('ChildManager1' as any);
    multiWindowManagerParent2 = TestBed.inject('ParentManager2' as any);
    multiWindowManagerParent3 = TestBed.inject('ParentManager3' as any);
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
    mockMultiWindowServiceParent1.setMockWindows(windows);
    mockMultiWindowServiceChild1.setMockWindows(windows);
    mockMultiWindowServiceParent2.setMockWindows(windows);
    mockMultiWindowServiceParent3.setMockWindows(windows);

    tick();
    TestBed.inject(ApplicationRef).tick(); // Trigger the effects    
  }

  describe('multiWindowRelationStatusChanged$', () => {
    const parent1WindowId = 'parent1-window-id';
    const child1WindowId = 'child1-window-id';
    const parent2WindowId = 'parent2-window-id';
    const parent3WindowId = 'parent3-window-id';

    it('should notify when relationship status changes', fakeAsync(() => {      
      let receivedStatusParent1: CommunicationStatusChangedPayload | null = null;
      let receivedStatusParent2: CommunicationStatusChangedPayload | null = null;
      let receivedStatusChild1: CommunicationStatusChangedPayload | null = null;
      let receivedStatusParent3: CommunicationStatusChangedPayload | null = null;

      mockMultiWindowServiceParent1.id = parent1WindowId;
      mockMultiWindowServiceChild1.id = child1WindowId;
      mockMultiWindowServiceParent2.id = parent2WindowId;
      mockMultiWindowServiceParent3.id = parent3WindowId;

      multiWindowManagerParent1.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusParent1 = status;
      });
      multiWindowManagerChild1.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusChild1 = status;
      });
      multiWindowManagerParent2.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusParent2 = status;
      });
      multiWindowManagerParent3.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatusParent3 = status;
      });
      
      // Set up initial state without a child
      setMockWindows([]);

      expect(receivedStatusParent1).toBeNull();
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild1).toBeNull();
      expect(receivedStatusParent3).toBeNull();

      // Register the first relation
      multiWindowManagerParent1.registerAsListener('testEstimateId1');
      setMockWindows([
        { id: parent1WindowId, estimateId: 'testEstimateId1', role: TabRole.Listener },
        { id: child1WindowId, estimateId: null, role: null },
        { id: parent2WindowId, estimateId: null, role: null },
        { id: parent3WindowId, estimateId: null, role: null },
      ]);
      expect(receivedStatusParent1).toBeNull();
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild1).toBeNull();
      expect(receivedStatusParent3).toBeNull();

      multiWindowManagerParent1.promoteToParent();
      setMockWindows([
        { id: parent1WindowId, estimateId: 'testEstimateId1', role: TabRole.Parent },
        { id: child1WindowId, estimateId: null, role: null },
        { id: parent2WindowId, estimateId: null, role: null },
        { id: parent3WindowId, estimateId: null, role: null },
      ]);
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusChild1).toBeNull();
      expect(receivedStatusParent3).toBeNull();

      multiWindowManagerChild1.scheduleRegisterAsChild('testEstimateId1');
      tick(3001);      
      setMockWindows([
        { id: parent1WindowId, estimateId: 'testEstimateId1', role: TabRole.Parent },
        { id: child1WindowId, estimateId: 'testEstimateId1', role: TabRole.Child },
        { id: parent2WindowId, estimateId: null, role: null },
        { id: parent3WindowId, estimateId: null, role: null },
      ]);
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusParent3).toBeNull();

      // Register the second listener, to a different estimate
      multiWindowManagerParent2.registerAsListener('testEstimateId2');
      setMockWindows([
        { id: parent1WindowId, estimateId: 'testEstimateId1', role: TabRole.Parent },
        { id: child1WindowId, estimateId: 'testEstimateId1', role: TabRole.Child },
        { id: parent2WindowId, estimateId: 'testEstimateId2', role: TabRole.Listener },
        { id: parent3WindowId, estimateId: null, role: null },
      ]);
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toBeNull();
      expect(receivedStatusParent3).toBeNull();

      const result = multiWindowManagerParent2.promoteToParent();
      expect(result).toBeTruthy();

      setMockWindows([
        { id: parent1WindowId, estimateId: 'testEstimateId1', role: TabRole.Parent },
        { id: child1WindowId, estimateId: 'testEstimateId1', role: TabRole.Child },
        { id: parent2WindowId, estimateId: 'testEstimateId2', role: TabRole.Parent },
        { id: parent3WindowId, estimateId: null, role: null },
      ]);
      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusParent3).toBeNull();

      // Register another listener for estimate1
      multiWindowManagerParent3.registerAsListener('testEstimateId1');
      tick(3001);
      setMockWindows([
        { id: parent1WindowId, estimateId: 'testEstimateId1', role: TabRole.Parent },
        { id: child1WindowId, estimateId: 'testEstimateId1', role: TabRole.Child },
        { id: parent2WindowId, estimateId: 'testEstimateId2', role: TabRole.Listener },
        { id: parent3WindowId, estimateId: 'testEstimateId1', role: TabRole.Listener },
      ]);

      expect(receivedStatusParent1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusParent3).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: false,
        selfWasChild: false,
      });

      // Break the first relationship by unregistering the parent
      multiWindowManagerParent1.unregister();
      setMockWindows([
        { id: parent1WindowId, estimateId: null, role: null },
        { id: child1WindowId, estimateId: 'testEstimateId1', role: TabRole.Child },
        { id: parent2WindowId, estimateId: 'testEstimateId2', role: TabRole.Listener },
        { id: parent3WindowId, estimateId: 'testEstimateId1', role: TabRole.Listener },
      ]);
      expect(receivedStatusParent1).toEqual({ // There will be no new notification on the parent after it unregistered itself
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusParent3).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: false,
        selfWasChild: false,
      });


      // Wait for disconnect polling to complete
      tick(20001);
      expect(receivedStatusParent1).toEqual({ // There will be no new notification on the parent after it unregistered itself
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        connectionStatus: ConnectionStatus.Disconnected, // Because we waited so much parent2 figures out that no child appears
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusParent3).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasParent: false,
        selfWasChild: false,
      });

      // Unregister the second parent as well
      multiWindowManagerParent3.unregister();
      setMockWindows([
        { id: parent1WindowId, estimateId: null, role: null },
        { id: child1WindowId, estimateId: null, role: null },
        { id: parent2WindowId, estimateId: 'testEstimateId2', role: TabRole.Listener },
        { id: parent3WindowId, estimateId: null, role: null },
      ]);
      expect(receivedStatusParent1).toEqual({ // There will be no new notification on the parent after it unregistered itself
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusChild1).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasParent: false,
        selfWasChild: true,
      });
      expect(receivedStatusParent2).toEqual({
        estimateId: 'testEstimateId2',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasParent: true,
        selfWasChild: false,
      });
      expect(receivedStatusParent3).toEqual({
        estimateId: 'testEstimateId1',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasParent: false,
        selfWasChild: false,
      });
    }));
  });
});
