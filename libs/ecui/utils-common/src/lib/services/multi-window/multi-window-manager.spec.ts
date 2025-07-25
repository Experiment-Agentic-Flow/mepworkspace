import { discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MultiWindowManager, CommunicationStatusChangedPayload } from './multi-window-manager';
import { KnownAppWindow, Message, MessageType, MultiWindowService } from 'ngx-multi-window';
import { Observable, Subject } from 'rxjs';

class MockMultiWindowService {
  public id = 'test-window-id';
  public name = '';
  private mockWindows: KnownAppWindow[] = [];
  private messageSubject = new Subject<Message>();
  private windowsSubject = new Subject<KnownAppWindow[]>();

  constructor() {}

  onWindows(): Observable<KnownAppWindow[]> {
    return this.windowsSubject.asObservable();
  }

  onMessage(): Observable<Message> {
    return this.messageSubject.asObservable();
  }

  sendMessage(windowId: string, event: string, payload?: unknown): void {
    // Mock implementation
  }

  getKnownWindows(): KnownAppWindow[] {
    return this.mockWindows;
  }

  // Test helper methods
  setMockWindows(windows: KnownAppWindow[]): void {
    this.mockWindows = windows;
    this.windowsSubject.next(this.mockWindows);
  }

  simulateMessage(message: Message): void {
    this.messageSubject.next(message);
  }

  // Helper method to create a KnownAppWindow
  createWindow(id: string, name: string): KnownAppWindow {
    return {
      id,
      name,
      stalled: false,
      self: false, // Mocked, not used in the production code at the moment
      heartbeat: Date.now()
    };
  }
}

describe('MultiWindowManager', () => {
  let multiWindowManager: MultiWindowManager;
  let mockMultiWindowService: MockMultiWindowService;

  beforeEach(() => {
    mockMultiWindowService = new MockMultiWindowService();

    TestBed.configureTestingModule({
      providers: [
        MultiWindowManager,
        { provide: MultiWindowService, useValue: mockMultiWindowService }
      ]
    });

    multiWindowManager = TestBed.inject(MultiWindowManager);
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
    it('should return false when estimate ID is empty', () => {
      expect(multiWindowManager.registerAsChild('')).toBeFalsy();
    });

    it('should return false when no parent or listeners found', () => {
      mockMultiWindowService.setMockWindows([]);
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeFalsy();
    });

    it('should return false when no parent or listeners found for the same estimate ID', () => {
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('other-window-id-1', 'otherTestEstimateId-1;parent'),
        mockMultiWindowService.createWindow('other-window-id-2', 'otherTestEstimateId-2;parent')
      ]);
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeFalsy();
    });

    it('should return true when already registered as child for the same estimate ID', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      mockMultiWindowService.id = 'child-window-id';
      
      // Set up mock windows to simulate a parent window
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ]);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
    });

    it('should return false when another window is already registered as child', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      mockMultiWindowService.id = 'child-window-id';
      
      // Set up mock windows to simulate a parent window
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('other-child-window-id', 'testEstimateId;child')
      ]);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeFalsy();
    });

    it('should successfully register as child when parent exists', () => {
      mockMultiWindowService.name = '';
      
      // Set up mock windows to simulate a parent window
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ]);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
      expect(mockMultiWindowService.name).toBe('testEstimateId;child');
    });

    it('should successfully register as child when only listeners exist', () => {
      mockMultiWindowService.name = '';
      
      // Set up mock windows to simulate a listener window
      // This scenario occurs when the child window is opened, but the known windows were not yet updated
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('listener-window-id', 'testEstimateId')
      ]);
      
      expect(multiWindowManager.registerAsChild('testEstimateId')).toBeTruthy();
      expect(mockMultiWindowService.name).toBe('testEstimateId;child');
    });
  });

  describe('sendMessageToParent', () => {
    it('should not send message when estimate ID is not set', () => {
      mockMultiWindowService.name = '';
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should not send message when parent window is not found', () => {
      mockMultiWindowService.setMockWindows([]);
      mockMultiWindowService.name = 'testEstimateId;child';
      
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should not send message when not registered as child', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ]);
      
      const sendSpy = jest.spyOn(mockMultiWindowService, 'sendMessage');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(sendSpy).not.toHaveBeenCalled();
    });

    it('should send message to parent when registered as child', () => {
      mockMultiWindowService.name = 'testEstimateId;child';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ]);
      
      const sendSpy = jest.spyOn(mockMultiWindowService, 'sendMessage');
      multiWindowManager.sendMessageToParent('testEvent', {data: 'test'});
      expect(sendSpy).toHaveBeenCalledWith('parent-window-id', 'testEvent', {data: 'test'});
    });
  });

  describe('sendMessageToChild', () => {
    it('should not send message when estimate ID is not set', () => {
      mockMultiWindowService.name = '';
      const consoleSpy = jest.spyOn(console, 'error');
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should not send message when no child window is found', () => {
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId;child')
      ]);
      mockMultiWindowService.name = 'testEstimateId;parent';
      const sendSpy = jest.spyOn(mockMultiWindowService, 'sendMessage');      
      
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(sendSpy).not.toHaveBeenCalled();
    });

    it('should not send message when not registered as parent', () => {
      mockMultiWindowService.name = 'testEstimateId';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ]);
      
      const sendSpy = jest.spyOn(mockMultiWindowService, 'sendMessage');
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(sendSpy).not.toHaveBeenCalled();
    });

    it('should send message to child when registered as parent', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child'),
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId;child'),
        mockMultiWindowService.createWindow('other-parent-window-id', 'other-testEstimateId;parent')
      ]);
      
      const sendSpy = jest.spyOn(mockMultiWindowService, 'sendMessage');
      multiWindowManager.sendMessageToChild('testEvent', {data: 'test'});
      expect(sendSpy).toHaveBeenCalledWith('child-window-id', 'testEvent', {data: 'test'});
    });

    it('should log error when multiple children are found', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('child1', 'testEstimateId;child'),
        mockMultiWindowService.createWindow('child2', 'testEstimateId;child')
      ]);
      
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
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('other-child-window-id', 'other-testEstimateId;child'),
        mockMultiWindowService.createWindow('other-parent-window-id', 'other-testEstimateId;parent')
      ]);
      expect(multiWindowManager.hasRegisteredChild()).toBeFalsy();
    });

    it('should return true when child window is found', () => {
      mockMultiWindowService.name = 'testEstimateId;parent';
      
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child'),
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ]);
      
      expect(multiWindowManager.hasRegisteredChild()).toBeTruthy();
    });
  });

  describe('multiWindowMessage$', () => {
    it('should forward received messages to subscribers', fakeAsync(() => {
      const testMessage: Message = {
        event: 'testEvent',
        payload: { data: 'testData' },
        senderId: 'sender-id',
        recipientId: 'test-window-id',
        messageId: 'test-message-id',
        sendTime: Date.now(),
        type: MessageType.MESSAGE
      };
      
      let receivedMessage: Message | null = null;
      multiWindowManager.multiWindowMessage$.subscribe(msg => {
        receivedMessage = msg;
      });
      
      mockMultiWindowService.simulateMessage(testMessage);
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
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent')
      ]);
      
      tick();
      
      // Now add a child to trigger a relationship change
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ]);
      
      tick();
      
      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.isConnected).toBeTruthy();
      expect(receivedStatus.selfWasParent).toBeTruthy();
    }));

    it('should notify when relationship status changes because of child registration and unregistration', fakeAsync(() => {
      mockMultiWindowService.name = '';

    // Set up initial state with a parent
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent')
      ]);
      
      let receivedStatus: CommunicationStatusChangedPayload | null = null;
      multiWindowManager.multiWindowRelationStatusChanged$.subscribe(status => {
        receivedStatus = status;
      });
            
      tick();

      multiWindowManager.registerAsChild('testEstimateId');
      
      // Now add a child to trigger a relationship change
      mockMultiWindowService.setMockWindows([
        mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
        mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
      ]);
      
      tick();
      
      expect(receivedStatus).not.toBeNull();
      expect(receivedStatus.estimateId).toBe('testEstimateId');
      expect(receivedStatus.isConnected).toBeTruthy();
      expect(receivedStatus.selfWasParent).toBeFalsy();
      expect(receivedStatus.selfWasChild).toBeTruthy();
    }));

    describe('constructor, onWindowsSubscription', () => {
      it('should unregister parent when child window is closed', fakeAsync(() => {
        mockMultiWindowService.name = 'testEstimateId;parent';
        
        // Set up initial state with a child
        mockMultiWindowService.setMockWindows([
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent'),
            mockMultiWindowService.createWindow('child-window-id', 'testEstimateId;child')
        ]);
        
        tick();
        
        // Now remove the child to trigger parent unregistration
        mockMultiWindowService.setMockWindows([
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;parent')
        ]);
        
        tick();
        
        expect(mockMultiWindowService.name).toBe('testEstimateId');
      }));

      it('should unregister child when parent window is closed', fakeAsync(() => {
        mockMultiWindowService.name = 'testEstimateId;child';
        
        // Set up initial state with a parent
        mockMultiWindowService.setMockWindows([
            mockMultiWindowService.createWindow('parent-window-id', 'testEstimateId;parent'),
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;child')
        ]);
        
        tick();
        
        // Now remove the parent to trigger child unregistration
        mockMultiWindowService.setMockWindows([
            mockMultiWindowService.createWindow('test-window-id', 'testEstimateId;child')
        ]);
        
        tick();
        
        expect(mockMultiWindowService.name).toBe('');        
     }));
    });
  });
});
