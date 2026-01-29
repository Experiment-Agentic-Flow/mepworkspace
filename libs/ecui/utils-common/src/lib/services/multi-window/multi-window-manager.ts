import { effect, Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { TabInfo, TabManager } from './tab-manager';

export interface Message {
  recipientId: string;
  event: string;
  data?: any;
  senderId: string;
}

export interface CommunicationStatusChangedPayload
{
  estimateId: string; // The estimate ID associated with the communication status change
  connectionStatus: 'connected' | 'pending' | 'disconnected';
  selfWasParent?: boolean; // True if this window was the parent before the change
  selfWasChild?: boolean; // True if this window was the child before the change
}

class MultiWindowRelation
{
  estimateId: string = null; // The id of the estimate associated with this relation
  // parentId: string = null; // The id of the parent window
  // childId: string = null; // The id of the child window
  connectionStatus: 'connected' | 'pending' | 'disconnected';
  disconnectIntervalId: ReturnType<typeof setInterval> | null = null;
}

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
  private readonly parentSuffix = ';parent'; // If this suffix is present in the window name, it means this window is a parent for that respective estimate, whose id is also set in the name
  private readonly childSuffix = ';child'; // If this suffix is present in the window name, it means this window is a child for that respective estimate, whose id is also set in the name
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

  private channel = new BroadcastChannel('app_sync_channel');
  private windows : TabInfo[] = [];

  constructor(
    private tabManager: TabManager
  ) {
    this.writeToConsole(`Initializing MultiWindowManager for ${this.tabManager.getTabInfo().name} (${this.tabManager.getTabInfo().id})`);

    // Clean up any existing relations that are no longer valid
    effect(() => {
      const otherWindows = [...this.tabManager.otherTabs()];
      this.writeToConsole(`Other tabs changed, other windows:`, JSON.stringify(otherWindows, null, 2));

      this.windows = otherWindows;
      this.windows.push(this.tabManager.getTabInfo()); // Include self in the known windows

      this.writeToConsole(`Other tabs changed, all windows:`, JSON.stringify(this.windows, null, 2));

      this.updateRelations(this.windows);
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
    this.writeToConsole(`Destroying ${this.tabManager.getTabInfo().name} (${this.tabManager.getTabInfo().id})`);
    this.resetDisconnectInterval();
    this.channel.close();
  }

  /*
   * Registers this window as a listener for the given estimateId.
   * A registered listener will receive notifications on multiWindowRelationStatusChanged$, regarding the parent-child relationship of the estimateId.
   */
  public registerAsListener(estimateId: string): boolean {
    this.writeToConsole(`Starting to register as listener with estimate Id: ${estimateId} and window Id: ${this.tabManager.getTabInfo().id}`);

    if (!estimateId) {
      console.error('MultiWindowManager: Cannot register listener with empty estimate Id');
      return false;
    }

    const existingEstimateId = this.getEstimateId();
    if (existingEstimateId === estimateId) {
      this.writeToConsole(`This window is already registered as a listener for: ${estimateId}. Stopping registration as listener.`);
      return true;      
    }

    if (this.isSelfChild()) {
      this.writeToConsole(`This window is already registered as a child for: ${existingEstimateId}. Stopping registration as listener.`);
      return false;
    }


    if (this.isSelfParent()) {
      // This scenario can happen when the user switches to a different estimate from the same project from the title bar.
      // The previous child window (if any) should unregister itself.
      this.writeToConsole(`This window is already registered as a parent for: ${existingEstimateId}. Unregistering and registering as listener for: ${estimateId}.`);
    }


    // Successfully register as listener
    this.tabManager.setTabName(estimateId);
    return true;
  }

  /*
   * Unregisters this window from being a listener on the estimateId.
   * This should be called when the user navigates away from the estimate.
   */
  public unregister(): void {
    this.writeToConsole(`Unregistering as listener with window Id: ${this.tabManager.getTabInfo().id}`);
    this.tabManager.setTabName('');
  }

  /*
   * Promote this window to be the parent for the estimateId.
   * This will allow this window to send messages to the child window. It is expected that the child window is not yet opened.
   */
  public promoteToParent(): boolean {
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot promote to parent if not already registered as a listener');
      return false;
    }

    this.writeToConsole(`Registering parent with estimate Id: ${estimateId} and window Id: ${this.tabManager.getTabInfo().id}`);

    const existingParentId = this.getExistingParentId(this.windows, estimateId);
    if (existingParentId) {
      if (existingParentId === this.tabManager.getTabInfo().id) {
        this.writeToConsole(`This window is already registered as the parent for estimate Id: ${estimateId}.`);
        return true;
      }
      
      this.writeToConsole(`estimate Id ${estimateId} is already registered with window Id: ${existingParentId}. Cannot register as parent.`);
      return false;
    }

    // Successfully register as parent
    this.tabManager.setTabName(`${estimateId}${this.parentSuffix}`);
    this.cachedRelation.connectionStatus = 'connected'; // TODOSS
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

      const parentWindowId = this.getExistingParentId(this.windows, estimateId);
      if (!parentWindowId) {
        this.writeToConsole(`No parent window found for child Id: ${estimateId}. Possibly the parent registration wasn't picked up yet.`);

        const getListenersForEstimateId = this.getListenersForEstimateId(this.windows, estimateId);
        if (getListenersForEstimateId.length == 0) {
          this.writeToConsole(`No listeners found for estimate Id: ${estimateId}. Cannot register as child.`);
          return false;
        }
      }
      const existingChildId = this.getExistingChildId(this.windows, estimateId);
      if (existingChildId) {
        if (existingChildId === this.tabManager.getTabInfo().id) {
          this.writeToConsole(`This window is already registered as the child for estimate Id: ${estimateId}.`);
          return true;
        } else {
          console.error(`Estimate Id ${estimateId} already has a registered child: ${existingChildId}. Cannot register as child.`);
          return false;
        }
      }

      // Register the child window
      this.writeToConsole(`Successfully registered child with estimate Id: ${estimateId} and ` + `window Id: ${this.tabManager.getTabInfo().id}`);
      this.tabManager.setTabName(`${estimateId};child`);
    }, 3000); // Allow enough time for the other tabs to announce themselves.
    return true;
  }

  /*
   * Will send a message to the parent window of the current estimateId.
   * It is already known if the sending window is a parent or a child so the distinction is added for clarity.
   */
  public sendMessageToParent(event: string, payload?: unknown): void {
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot send message to parent, estimateId is not set. Event: ', event, 'payload: ', payload);
      return;
    }

    this.writeToConsole('Sending message to parent with event: ', event, 'and payload: ', payload);

    const parentWindowId = this.getExistingParentId(this.windows, estimateId);
    if (parentWindowId) {
      if (this.isSelfChild()) {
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
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot send message to child, estimateId is not set. Event: ', event, 'payload: ', payload);
      return;
    }

    this.writeToConsole('Sending message to child with event: ', event, 'and payload: ', payload);
    
    const childWindowId = this.getExistingChildId(this.windows, estimateId);
    if (!childWindowId) {
      this.writeToConsole(`No children window found for estimateId: ${estimateId}`);
      return;
    }

    if (!this.isSelfParent()) {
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
   * Checks if this window has registered a child for the current estimateId.
   * This is used to determine if the graphical takeoff window is already opened for the current estimate.
   */
  public hasRegisteredChild() : boolean {
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      return false;
    }

    return !!this.getExistingChildId(this.windows, estimateId);
  }

  private updateRelations(windows: TabInfo[]) {
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      // This window is not registered to any estimate, so it doesn't need notifications
      return;
    }

    const newParentId = this.getExistingParentId(windows, estimateId);
    const newChildId = this.getExistingChildId(windows, estimateId);

    const selfIsParent = this.isSelfParent();
    const selfIsChild = this.isSelfChild();

    // If self is a parent and it doesn't have a current child, it means the child has yet to be opened.
    // But if the child was already cached, it means it was disconnected.
    if (selfIsParent && !newChildId) {
      this.writeToConsole(`This window is a parent but the child window for estimateId: ${estimateId} is not found.`);
      if (this.cachedRelation.connectionStatus === 'disconnected') {
        console.error('Unexpected disconnected status');
        return;
      }

      if (this.cachedRelation.connectionStatus === 'connected') {
        this.cachedRelation.connectionStatus = 'pending';

        // Cancel any existing interval
        this.resetDisconnectInterval();

        let attemptCount = 0;
        const maxAttempts = 15;

        this.writeToConsole(`The child window for estimateId: ${estimateId} has been closed. Starting polling for reconnection (max ${maxAttempts} attempts).`);

        this.cachedRelation.disconnectIntervalId = setInterval(() => {
          attemptCount++;
          this.writeToConsole(`The child window for estimateId: ${estimateId} has been closed. Checking if connection is reestablished (attempt ${attemptCount}/${maxAttempts}).`);

          // Check if connection was reestablished or status changed - cancel polling
          if (this.cachedRelation.connectionStatus !== 'pending') {
            this.writeToConsole(`Connection status changed to '${this.cachedRelation.connectionStatus}' for estimateId: ${estimateId}. Cancelling polling.`);
            this.resetDisconnectInterval();
            return;
          }

          // Stop after max attempts
          if (attemptCount >= maxAttempts) {
            this.writeToConsole(`Max attempts (${maxAttempts}) reached for estimateId: ${estimateId}. Stopping polling.`);

            // Register as listener
            this.tabManager.setTabName(estimateId);
            this.cachedRelation.connectionStatus = 'disconnected';

            this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
            this.multiWindowRelationStatusSubject$.next({
              estimateId: estimateId,
              connectionStatus: 'disconnected',
              selfWasParent: selfIsParent,
              selfWasChild: selfIsChild
            });

            this.resetDisconnectInterval();
          }
        }, 2000);

        this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
          this.multiWindowRelationStatusSubject$.next({
            estimateId: estimateId,
            connectionStatus: 'pending',
            selfWasParent: selfIsParent,
            selfWasChild: selfIsChild
          });
      }
      return;
    }

    if (selfIsChild && !newParentId) {
      this.writeToConsole(`This window is a child but the parent window for estimateId: ${estimateId} is not found.`);
      if (this.cachedRelation.connectionStatus === 'disconnected') {
        console.error('Unexpected disconnected status');
        return;
      }

      if (this.cachedRelation.connectionStatus === 'connected') {
        this.cachedRelation.connectionStatus = 'pending';

        this.resetDisconnectInterval();

        let attemptCount = 0;
        const maxAttempts = 15;

        this.writeToConsole(`The parent window for estimateId: ${estimateId} has been closed. Starting polling for reconnection (max ${maxAttempts} attempts).`);

        this.cachedRelation.disconnectIntervalId = setInterval(() => {
          attemptCount++;
          this.writeToConsole(`The parent window for estimateId: ${estimateId} has been closed. Checking if connection is reestablished (attempt ${attemptCount}/${maxAttempts}).`);
          // Check if connection was reestablished or status changed - cancel polling
          if (this.cachedRelation.connectionStatus !== 'pending') {
            this.writeToConsole(`Connection status changed to '${this.cachedRelation.connectionStatus}' for estimateId: ${estimateId}. Cancelling polling.`);
            this.resetDisconnectInterval();
            return;
          }

          // Stop after max attempts
          if (attemptCount >= maxAttempts) {
            this.writeToConsole(`Max attempts (${maxAttempts}) reached for estimateId: ${estimateId}. Stopping polling.`);

            // Unregister from this estimate. The child window should be closed manually.
            this.unregister();
            this.cachedRelation.connectionStatus = 'disconnected';

            this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
            this.multiWindowRelationStatusSubject$.next({
              estimateId: estimateId,
              connectionStatus: 'disconnected',
              selfWasParent: selfIsParent,
              selfWasChild: selfIsChild
            });

            this.resetDisconnectInterval();
          }
        }, 2000);

        this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Connection status: ${this.cachedRelation.connectionStatus}`);
          this.multiWindowRelationStatusSubject$.next({
            estimateId: estimateId,
            connectionStatus: 'pending',
            selfWasParent: selfIsParent,
            selfWasChild: selfIsChild
          });
      }
      return;
    }

    let isConnected = !!newParentId && !!newChildId;
    if (isConnected) {
      if (this.cachedRelation.connectionStatus !== 'connected') {
        this.cachedRelation.connectionStatus = 'connected';

        this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Is connected now.`);
        this.multiWindowRelationStatusSubject$.next({
          estimateId: estimateId,
          connectionStatus: 'connected',
          selfWasParent: selfIsParent,
          selfWasChild: selfIsChild
        });
      } else {
        this.writeToConsole(`Communication status for estimateId: ${estimateId} remains connected.`);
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
    return knownWindows.filter(window => window.name.startsWith(estimateId) && this.isParent(window.name)).map(window => window.id);
  }
  
  private getExistingChildId(knownWindows: TabInfo[], estimateId: string): string | null {
    const childIds = this.getChildrenForEstimateId(knownWindows, estimateId);
    if (childIds.length > 1) {
      console.error(`MultiWindowManager: More than one child found for estimateId: ${estimateId}. This is not supported.`);
    }

    return childIds.length > 0 ? childIds[0] : null;
  }

  private getChildrenForEstimateId(knownWindows: TabInfo[], estimateId: string): string[] {
    return knownWindows.filter(window => window.name.startsWith(estimateId) && this.isChild(window.name)).map(window => window.id);
  }

  private getListenersForEstimateId(knownWindows: TabInfo[], estimateId: string): string[] {
    return knownWindows.filter(window => window.name.startsWith(estimateId) && !this.isParent(window.name) && !this.isChild(window.name)).map(window => window.id);
  }

  private getEstimateId() : string | null
  {
    if (!this.tabManager.getTabInfo().name) {
      return null;
    }
    
    const parts = this.tabManager.getTabInfo().name.split(';');
    return parts.length > 0 ? parts[0] : null;
  }

  private isSelfParent(): boolean {
    return this.isParent(this.tabManager.getTabInfo().name);
  }

  private isParent(windowName: string): boolean {
    return windowName.endsWith(this.parentSuffix);
  }

  private isSelfChild(): boolean {
    return this.isChild(this.tabManager.getTabInfo().name);
  }

  private isChild(windowName: string): boolean {
    return windowName.endsWith(this.childSuffix);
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