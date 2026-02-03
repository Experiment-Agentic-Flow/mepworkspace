import { effect, Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { TabInfo, TabManager, TabRole } from './tab-manager';

export interface Message {
  recipientId: string;
  event: string;
  data?: any;
  senderId: string;
}

export enum ConnectionStatus {
  Connected = 'connected',
  Pending = 'pending',
  Disconnected = 'disconnected'
}

export interface CommunicationStatusChangedPayload
{
  estimateId: string; // The estimate ID associated with the communication status change
  connectionStatus: ConnectionStatus;
  selfWasParent?: boolean; // True if this window was the parent before the change
  selfWasChild?: boolean; // True if this window was the child before the change
}

class MultiWindowRelation
{
  estimateId: string = null; // The id of the estimate associated with this relation
  connectionStatus: ConnectionStatus = ConnectionStatus.Connected;
  disconnectIntervalId: ReturnType<typeof setInterval> | null = null;
}

const TIMEOUT_MAX_ATTEMPTS = 10;
const TIMEOUT_INTERVAL_MS = 2000;
const REGISTER_CHILD_DELAY_MS = 3000;

/*
 * TODOSS
 * Wrapper over the ngx-multi-window MultiWindowService, which limits the communication to
 * a two-way parent-child relationship. This was initially designed to support
 * the graphical takeoff feature, where we have a parent window (the main estimate window)
 * and the child window (the graphical takeoff window). The parent window can send messages only to
 * the child window, and the child window can send messages only to the parent window.
 * Other windows can register as listeners to the same estimate, but they will not be able to send messages to the parent or child window.
 */
@Injectable({
  providedIn: 'root'
})
export class MultiWindowManager implements OnDestroy {
  private readonly isLoggingEnabled = true; // Set to true to enable logging // TODOSS
  
  private cachedRelation: MultiWindowRelation = new MultiWindowRelation(); // This is used to keep track of the cached relation between the parent and child window
  private messageSubject = new Subject<Message>();
  private multiWindowRelationStatusSubject$ = new Subject<CommunicationStatusChangedPayload>();
  private 

  // Will publish messages received from other windows which are addressed to this window.
  public readonly multiWindowMessage$: Observable<Message> = this.messageSubject.asObservable();

  // Will publish status changes for the current window, e.g if a child window was connected or disconnected or a parent window was disconnected.
  // This is mostly used to highlight or not the drawings navigation side menu item 
  public readonly multiWindowRelationStatusChanged$: Observable<CommunicationStatusChangedPayload> = this.multiWindowRelationStatusSubject$.asObservable();

  private channel = new BroadcastChannel('ecui_multiwindowcomm_channel');
  private otherWindows : TabInfo[] = [];
  

  constructor(
    private tabManager: TabManager
  ) {
    this.writeToConsole(`Initializing MultiWindowManager for ${JSON.stringify(this.tabManager.getTabInfo(), null, 2)}`);

    // Clean up any existing relations that are no longer valid
    effect(() => {
      this.otherWindows = [...this.tabManager.otherTabs()];
      this.writeToConsole(`Other tabs changed, other windows:`, JSON.stringify(this.otherWindows, null, 2));
      this.writeToConsole(`Current tab info:`, JSON.stringify(this.tabManager.getTabInfo(), null, 2));

      const allWindows = [...this.otherWindows, this.tabManager.getTabInfo()];
      this.updateRelations(allWindows);
    });


    this.channel.onmessage = (event) => {
      this.writeToConsole(`Received message: ${event.data.event} with payload: ${event.data.payload}`);
      if (event.data.recipientId !== this.tabManager.getTabInfo().id) {
        this.writeToConsole(`Message not intended for this window (recipientId: ${event.data.recipientId}). Ignoring.`);
        return;
      }

      this.messageSubject.next(event.data);
    };
  }

  ngOnDestroy(): void {
    this.writeToConsole(`Destroying ${JSON.stringify(this.tabManager.getTabInfo(), null, 2)}`);
    this.resetDisconnectInterval();
    this.channel.close();
  }

  /*
   * Registers this window as a listener for the given estimateId.
   * A registered listener will receive notifications on multiWindowRelationStatusChanged$, regarding the parent-child relationship of the estimateId.
   */
  public registerAsListener(estimateId: string): boolean {
    this.writeToConsole(`Starting to register as listener with estimate Id: ${estimateId} for tab: ${JSON.stringify(this.tabManager.getTabInfo(), null, 2)}`);

    if (!estimateId) {
      console.error('MultiWindowManager: Cannot register listener with empty estimate Id');
      return false;
    }

    const existingEstimateId = this.tabManager.getTabInfo().estimateId;
    if (existingEstimateId === estimateId) {
      this.writeToConsole(`This window is already registered as a listener for: ${estimateId}. Stopping registration as listener.`);
      return true;      
    }

    if (this.tabManager.getTabInfo().role === TabRole.Child) {
      this.writeToConsole(`This window is already registered as a child for: ${existingEstimateId}. Stopping registration as listener.`);
      return false;
    }


    if (this.tabManager.getTabInfo().role === TabRole.Parent) {
      // This scenario can happen when the user switches to a different estimate from the same project from the title bar.
      // The previous child window (if any) should unregister itself.
      this.writeToConsole(`This window is already registered as a parent for: ${existingEstimateId}. Unregistering and registering as listener for: ${estimateId}.`);
    }


    // Successfully register as listener
    this.tabManager.setTabProperties(estimateId, TabRole.Listener);
    return true;
  }

  /*
   * Unregisters this window from being a listener on the estimateId.
   * This should be called when the user navigates away from the estimate.
   */
  public unregister(): void {
    this.writeToConsole(`Unregistering completely tab ${JSON.stringify(this.tabManager.getTabInfo(), null, 2)}`);
    this.tabManager.setTabProperties(null, null);
  }

  /*
   * Promote this window to be the parent for the estimateId.
   * This will allow this window to send messages to the child window. It is expected that the child window is not yet opened.
   */
  public promoteToParent(): boolean {
    const estimateId = this.tabManager.getTabInfo().estimateId;
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot promote to parent if not already registered as a listener');
      return false;
    }

    this.writeToConsole(`Registering parent with estimate Id: ${estimateId} for tab: ${JSON.stringify(this.tabManager.getTabInfo(), null, 2)}`);

    if (this.tabManager.getTabInfo().role === TabRole.Parent) {
      this.writeToConsole(`This window is already registered as the parent for estimate Id: ${estimateId}.`);
      return true;
    }

    const existingParentId = this.getExistingParentId(this.otherWindows, estimateId);
    if (existingParentId) {      
      this.writeToConsole(`estimate Id ${estimateId} is already registered with window Id: ${existingParentId}. Cannot register as parent.`);
      return false;
    }

    // Successfully register as parent
    this.tabManager.setTabProperties(estimateId, TabRole.Parent);
    this.cachedRelation.connectionStatus = ConnectionStatus.Connected;
    return true;
  }

  /*
   * Registers this window as a child for the estimateId.
   * This will allow this window to send messages to the parent window.
   * It is expected that the parent window is already opened and registered as a parent for the estimateId.
   */
  public registerAsChild(estimateId: string): boolean {
    this.writeToConsole(`Attempting to register as child for estimate Id: ${estimateId}`);
      setTimeout(() => {
        
      if (!estimateId) {
        console.error('MultiWindowManager: Cannot register child with empty estimate Id');
        return false;
      }

      this.writeToConsole(`Registering child with estimate Id: ${estimateId} and ` + `window Id: ${this.tabManager.getTabInfo().id}`);
      if (this.tabManager.getTabInfo().role === TabRole.Child) {
        this.writeToConsole(`This window is already registered as the child for estimate Id: ${estimateId}.`);
        return true;
      }

      const existingChildId = this.getExistingChildId(this.otherWindows, estimateId);
      if (existingChildId) {
        console.error(`Estimate Id ${estimateId} already has a registered child: ${existingChildId}. Cannot register as child.`);
        return false;
      }

      const parentWindowId = this.getExistingParentId(this.otherWindows, estimateId);
      if (!parentWindowId) {
        this.writeToConsole(`No parent window found for child Id: ${estimateId}. Cannot register as child.`);
      }

      // Register the child window
      this.writeToConsole(`Successfully registered child with estimate Id: ${estimateId} and ` + `window Id: ${this.tabManager.getTabInfo().id}`);
      this.tabManager.setTabProperties(estimateId, TabRole.Child);
    }, REGISTER_CHILD_DELAY_MS); // Allow enough time for the other tabs to announce themselves, since registerAsChild is called right after opening the child window.
    return true;
  }

  /*
   * Will send a message to the parent window of the current estimateId.
   * It is already known if the sending window is a parent or a child so the distinction is added for clarity.
   */
  public sendMessageToParent(event: string, payload?: unknown): void {
    const estimateId = this.tabManager.getTabInfo().estimateId;
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot send message to parent, estimateId is not set. Event: ', event, 'payload: ', payload);
      return;
    }

    this.writeToConsole('Sending message to parent with event: ', event, 'and payload: ', payload);

    const parentWindowId = this.getExistingParentId(this.otherWindows, estimateId);
    if (parentWindowId) {
      if (this.tabManager.getTabInfo().role === TabRole.Child) {
        const message : Message = {
          recipientId: parentWindowId,
          event: event,
          data: payload,
          senderId: this.tabManager.getTabInfo().id
        }
        this.channel.postMessage(message);
      } else {
        this.writeToConsole(`This window is not registered as a child for estimateId: ${estimateId}. Cannot send message to parent.`);
      }
    } else {
      console.error(`No parent window found for estimateId: ${estimateId}`);
    }
  }

  /*
   * Will send a message to the child window of the current estimateId.
   * It is already known if the sending window is a parent or a child so the distinction is added for clarity.
   */
  public sendMessageToChild(event: string, payload?: unknown): void {
    const estimateId = this.tabManager.getTabInfo().estimateId;
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot send message to child, estimateId is not set. Event: ', event, 'payload: ', payload);
      return;
    }

    this.writeToConsole('Sending message to child with event: ', event, 'and payload: ', payload);
    
    const childWindowId = this.getExistingChildId(this.otherWindows, estimateId);
    if (!childWindowId) {
      this.writeToConsole(`No children window found for estimateId: ${estimateId}`);
      return;
    }

    if (this.tabManager.getTabInfo().role !== TabRole.Parent) {
      this.writeToConsole(`This window is not registered as a parent for estimateId: ${estimateId}. Cannot send message to child.`);
      return;
    }
    
    const message : Message = {
      recipientId: childWindowId,
      event: event,
      data: payload,
      senderId: this.tabManager.getTabInfo().id
    }
    this.channel.postMessage(message);
  }

  /*
   * Checks if any window has registered a child.
   * This is used to determine if the graphical takeoff window is already opened.
   * At the moment graphical takeoff doesn't support multiple estimates being opened in different tabs.
   */
  public isAnyChildRegistered() : boolean {
    if (this.tabManager.getTabInfo().role === TabRole.Child) {
      return true;
    }

    const isAnyChildRegistered = this.otherWindows.some(window => window.role === TabRole.Child);
    return isAnyChildRegistered;
  }

  private updateRelations(windows: TabInfo[]) {
    const estimateId = this.tabManager.getTabInfo().estimateId;
    if (!estimateId) {
      // This window is not registered to any estimate, so it doesn't need notifications
      return;
    }

    const newParentId = this.getExistingParentId(windows, estimateId);
    const newChildId = this.getExistingChildId(windows, estimateId);

    const selfIsParent = this.tabManager.getTabInfo().role === TabRole.Parent;
    const selfIsChild = this.tabManager.getTabInfo().role === TabRole.Child;

    // If self is a parent and it doesn't have a current child, it means the child has yet to be opened.
    // But if the child was already cached, it means it was disconnected.
    if (selfIsParent && !newChildId) {
      this.writeToConsole(`This window is a parent but the child window for estimateId: ${estimateId} is not found.`);
      if (this.cachedRelation.connectionStatus === ConnectionStatus.Disconnected) {
        console.error('Unexpected disconnected status');
        return;
      }

      if (this.cachedRelation.connectionStatus === ConnectionStatus.Connected) {
        this.cachedRelation.connectionStatus = ConnectionStatus.Pending;

        // Cancel any existing interval
        this.resetDisconnectInterval();

        let attemptCount = 0;

        this.writeToConsole(`The child window for estimateId: ${estimateId} has been closed. Starting polling for reconnection (max ${TIMEOUT_MAX_ATTEMPTS} attempts).`);

        this.cachedRelation.disconnectIntervalId = setInterval(() => {
          attemptCount++;
          this.writeToConsole(`The child window for estimateId: ${estimateId} has been closed. Checking if connection is reestablished (attempt ${attemptCount}/${TIMEOUT_MAX_ATTEMPTS}).`);
          // Check if connection was reestablished or status changed - cancel polling
          if (this.cachedRelation.connectionStatus !== ConnectionStatus.Pending) {
            this.writeToConsole(`Connection status changed to '${this.cachedRelation.connectionStatus}' for estimateId: ${estimateId}. Cancelling polling.`);
            this.resetDisconnectInterval();
            return;
          }

          // Stop after max attempts and register as listener
          if (attemptCount >= TIMEOUT_MAX_ATTEMPTS) {
            this.writeToConsole(`Max attempts (${TIMEOUT_MAX_ATTEMPTS}) reached for estimateId: ${estimateId}. Stopping polling.`);

            this.tabManager.setTabProperties(estimateId, TabRole.Listener);
            this.cachedRelation.connectionStatus = ConnectionStatus.Disconnected;

            this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
            this.multiWindowRelationStatusSubject$.next({
              estimateId: estimateId,
              connectionStatus: ConnectionStatus.Disconnected,
              selfWasParent: selfIsParent,
              selfWasChild: selfIsChild
            });
            
            this.resetDisconnectInterval();
          }
        }, TIMEOUT_INTERVAL_MS);

        // Send notification that the connection status is pending
        this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
        this.multiWindowRelationStatusSubject$.next({
          estimateId: estimateId,
          connectionStatus: ConnectionStatus.Pending,
          selfWasParent: selfIsParent,
          selfWasChild: selfIsChild
        });
      }
      return;
    }

    if (selfIsChild && !newParentId) {
      this.writeToConsole(`This window is a child but the parent window for estimateId: ${estimateId} is not found.`);
      if (this.cachedRelation.connectionStatus === ConnectionStatus.Disconnected) {
        console.error('Unexpected disconnected status');
        return;
      }

      if (this.cachedRelation.connectionStatus === ConnectionStatus.Connected) {
        this.cachedRelation.connectionStatus = ConnectionStatus.Pending;

        this.resetDisconnectInterval();

        let attemptCount = 0;

        this.writeToConsole(`The parent window for estimateId: ${estimateId} has been closed. Starting polling for reconnection (max ${TIMEOUT_MAX_ATTEMPTS} attempts).`);

        this.cachedRelation.disconnectIntervalId = setInterval(() => {
          attemptCount++;
          this.writeToConsole(`The parent window for estimateId: ${estimateId} has been closed. Checking if connection is reestablished (attempt ${attemptCount}/${TIMEOUT_MAX_ATTEMPTS}).`);
          // Check if connection was reestablished or status changed - cancel polling
          if (this.cachedRelation.connectionStatus !== ConnectionStatus.Pending) {
            this.writeToConsole(`Connection status changed to '${this.cachedRelation.connectionStatus}' for estimateId: ${estimateId}. Cancelling polling.`);
            this.resetDisconnectInterval();
            return;
          }

          // Stop after max attempts
          if (attemptCount >= TIMEOUT_MAX_ATTEMPTS) {
            this.writeToConsole(`Max attempts (${TIMEOUT_MAX_ATTEMPTS}) reached for estimateId: ${estimateId}. Stopping polling.`);

            // Unregister from this estimate. The child window should be closed manually.
            this.unregister();
            this.cachedRelation.connectionStatus = ConnectionStatus.Disconnected;

            this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
            this.multiWindowRelationStatusSubject$.next({
              estimateId: estimateId,
              connectionStatus: ConnectionStatus.Disconnected,
              selfWasParent: selfIsParent,
              selfWasChild: selfIsChild
            });

            this.resetDisconnectInterval();
          }
        }, TIMEOUT_INTERVAL_MS);

        // Send notification that the connection status is pending
        this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
        this.multiWindowRelationStatusSubject$.next({
          estimateId: estimateId,
          connectionStatus: ConnectionStatus.Pending,
          selfWasParent: selfIsParent,
          selfWasChild: selfIsChild
        });
      }
      return;
    }

    let isConnected = !!newParentId && !!newChildId;
    if (isConnected) {
      if (this.cachedRelation.connectionStatus !== ConnectionStatus.Connected) {
        this.cachedRelation.connectionStatus = ConnectionStatus.Connected;

        this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. ${ConnectionStatus.Connected}.`);
        this.multiWindowRelationStatusSubject$.next({
          estimateId: estimateId,
          connectionStatus: ConnectionStatus.Connected,
          selfWasParent: selfIsParent,
          selfWasChild: selfIsChild
        });
      } else {
        this.writeToConsole(`Communication status for estimateId: ${estimateId} remains connected.`);
      }
    } else {
      if (!selfIsChild && !selfIsParent) {
        if (this.cachedRelation.connectionStatus === ConnectionStatus.Connected) {
          this.cachedRelation.connectionStatus = ConnectionStatus.Pending;

          this.resetDisconnectInterval();

          let attemptCount = 0;

          this.writeToConsole(`The parent window or child window for estimateId: ${estimateId} has been closed. Starting polling for reconnection (max ${TIMEOUT_MAX_ATTEMPTS} attempts).`);

          this.cachedRelation.disconnectIntervalId = setInterval(() => {
            attemptCount++;
            this.writeToConsole(`The parent window or child window for estimateId: ${estimateId} has been closed. Checking if connection is reestablished (attempt ${attemptCount}/${TIMEOUT_MAX_ATTEMPTS}).`);
            // Check if connection was reestablished or status changed - cancel polling
            if (this.cachedRelation.connectionStatus !== ConnectionStatus.Pending) {
              this.writeToConsole(`Connection status changed to '${this.cachedRelation.connectionStatus}' for estimateId: ${estimateId}. Cancelling polling.`);
              this.resetDisconnectInterval();
              return;
            }

            // Stop after max attempts
            if (attemptCount >= TIMEOUT_MAX_ATTEMPTS) {
              this.writeToConsole(`Max attempts (${TIMEOUT_MAX_ATTEMPTS}) reached for estimateId: ${estimateId}. Stopping polling.`);

              // This window should remain a listener, so no need to change its properties.
              this.cachedRelation.connectionStatus = ConnectionStatus.Disconnected;

              this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
              this.multiWindowRelationStatusSubject$.next({
                estimateId: estimateId,
                connectionStatus: ConnectionStatus.Disconnected,
                selfWasParent: selfIsParent,
                selfWasChild: selfIsChild
              });

              this.resetDisconnectInterval();
            }
          }, TIMEOUT_INTERVAL_MS);

          // Send notification that the connection status is pending
          this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
          this.multiWindowRelationStatusSubject$.next({
            estimateId: estimateId,
            connectionStatus: ConnectionStatus.Pending,
            selfWasParent: selfIsParent,
            selfWasChild: selfIsChild
          });
        }
      }
    }
  }

  private getExistingParentId(knownWindows: TabInfo[], estimateId: string): string | null {
    const parentIds = this.getParentsForEstimateId(knownWindows, estimateId);
    if (parentIds.length > 1) {
      console.error(`MultiWindowManager: More than one parent found for estimateId: ${estimateId}. This is not supported.`);
    }

    return parentIds.length > 0 ? parentIds[0] : null;
  }

  private getParentsForEstimateId(knownWindows: TabInfo[], estimateId: string): string[] {
    return knownWindows.filter(window => window.estimateId === estimateId && window.role === TabRole.Parent).map(window => window.id);
  }
  
  private getExistingChildId(knownWindows: TabInfo[], estimateId: string): string | null {
    const childIds = this.getChildrenForEstimateId(knownWindows, estimateId);
    if (childIds.length > 1) {
      console.error(`MultiWindowManager: More than one child found for estimateId: ${estimateId}. This is not supported.`);
    }

    return childIds.length > 0 ? childIds[0] : null;
  }

  private getChildrenForEstimateId(knownWindows: TabInfo[], estimateId: string): string[] {
    return knownWindows.filter(window => window.estimateId === estimateId && window.role === TabRole.Child).map(window => window.id);
  }
    
  private writeToConsole(...args: unknown[]): void {
    if (this.isLoggingEnabled) {
      console.log(`${new Date().toISOString()}: MultiWindowManager ${this.tabManager.getTabInfo().id}:`, ...args);
    }
  }

  private resetDisconnectInterval(): void {
    if (this.cachedRelation.disconnectIntervalId) {
      clearInterval(this.cachedRelation.disconnectIntervalId);
      this.cachedRelation.disconnectIntervalId = null;
    }
  }
}