import { Injectable, OnDestroy } from '@angular/core';
import { KnownAppWindow, Message, MultiWindowService } from 'ngx-multi-window'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject } from 'rxjs';

export interface CommunicationStatusChangedPayload
{
  estimateId: string; // The estimate ID associated with the communication status change
  isConnected: boolean; // True if the window is connected, false if it is disconnected
  selfWasParent?: boolean; // True if this window was the parent before the change
  selfWasChild?: boolean; // True if this window was the child before the change
}

class MultiWindowRelation
{
  estimateId: string = null; // The id of the estimate associated with this relation
  parentId: string = null; // The id of the parent window
  childId: string = null; // The id of the child window
}

/*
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
  private readonly isLoggingEnabled = false; // Set to true to enable logging

  private cachedRelation: MultiWindowRelation = new MultiWindowRelation(); // This is used to keep track of the cached relation between the parent and child window
  private messageSubject = new Subject<Message>();
  private multiWindowRelationStatusSubject$ = new Subject<CommunicationStatusChangedPayload>();

  // Will publish messages received from other windows which are addressed to this window.
  public readonly multiWindowMessage$: Observable<Message> = this.messageSubject.asObservable();

  // Will publish status changes for the current window, e.g if a child window was connected or disconnected or a parent window was disconnected.
  // This is mostly used to highlight or not the drawings navigation side menu item 
  public readonly multiWindowRelationStatusChanged$: Observable<CommunicationStatusChangedPayload> = this.multiWindowRelationStatusSubject$.asObservable();

  constructor(
    private multiWindowService: MultiWindowService
  ) {
    this.writeToConsole(`Initializing ${this.multiWindowService.name} (${this.multiWindowService.id})`);
    this.multiWindowService.name = ''; // Clear the name of the window to avoid conflicts

    // Clean up any existing relations that are no longer valid
    this.multiWindowService.onWindows().pipe(takeUntilDestroyed()).subscribe((windows : KnownAppWindow[]) => {
      this.updateRelations(windows);
    });

    this.multiWindowService.onMessage().pipe(takeUntilDestroyed()).subscribe((message) => {
      this.writeToConsole(`Received message: ${message.event} with payload: ${message.payload}`);

      this.messageSubject.next(message);
    });
  }

  ngOnDestroy(): void {
    this.writeToConsole(`Destroying ${this.multiWindowService.name} (${this.multiWindowService.id})`);
    this.multiWindowService.name = ''; // Clear the name of the window to avoid possible conflicts
  }

  /*
   * Registers this window as a listener for the given estimateId.
   * A registered listener will receive notifications on multiWindowRelationStatusChanged$, regarding the parent-child relationship of the estimateId.
   */
  public registerAsListener(estimateId: string): boolean {
    this.writeToConsole(`Starting to register as listener with estimate Id: ${estimateId} and window Id: ${this.multiWindowService.id}`);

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
    this.multiWindowService.name = estimateId;
    return true;
  }

  /*
   * Unregisters this window from being a listener on the estimateId.
   * This should be called when the user navigates away from the estimate.
   */
  public unregister(): void {
    this.writeToConsole(`Unregistering as listener with window Id: ${this.multiWindowService.id}`);
    this.multiWindowService.name = '';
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

    this.writeToConsole(`Registering parent with estimate Id: ${estimateId} and window Id: ${this.multiWindowService.id}`);

    const existingParentId = this.getExistingParentId(this.multiWindowService.getKnownWindows(), estimateId);
    if (existingParentId) {
      if (existingParentId === this.multiWindowService.id) {
        this.writeToConsole(`This window is already registered as the parent for estimate Id: ${estimateId}.`);
        return true;
      }
      
      this.writeToConsole(`estimate Id ${estimateId} is already registered with window Id: ${existingParentId}. Cannot register as parent.`);
      return false;
    }

    // Successfully register as parent
    this.multiWindowService.name = `${estimateId}${this.parentSuffix}`;
    return true;
  }

  /*
   * Registers this window as a child for the estimateId.
   * This will allow this window to send messages to the parent window.
   * It is expected that the parent window is already opened and registered as a parent for the estimateId.
   */
  public registerAsChild(estimateId: string): boolean {
    if (!estimateId) {
      console.error('MultiWindowManager: Cannot register child with empty estimate Id');
      return false;
    }

    this.writeToConsole(`Registering child with estimate Id: ${estimateId} and ` + `window Id: ${this.multiWindowService.id}`);

    const parentWindowId = this.getExistingParentId(this.multiWindowService.getKnownWindows(), estimateId);
    if (!parentWindowId) {
      this.writeToConsole(`No parent window found for child Id: ${estimateId}. Possibly the parent registration wasn't picked up yet.`);

      const getListenersForEstimateId = this.getListenersForEstimateId(this.multiWindowService.getKnownWindows(), estimateId);
      if (getListenersForEstimateId.length == 0) {
        this.writeToConsole(`No listeners found for estimate Id: ${estimateId}. Cannot register as child.`);
        return false;
      }
    }
    const existingChildId = this.getExistingChildId(this.multiWindowService.getKnownWindows(), estimateId);
    if (existingChildId) {
      if (existingChildId === this.multiWindowService.id) {
        this.writeToConsole(`This window is already registered as the child for estimate Id: ${estimateId}.`);
        return true;
      } else {
        console.error(`Estimate Id ${estimateId} already has a registered child: ${existingChildId}. Cannot register as child.`);
        return false;
      }
    }

    // Register the child window
    this.multiWindowService.name = `${estimateId};child`;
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

    const parentWindowId = this.getExistingParentId(this.multiWindowService.getKnownWindows(), estimateId);
    if (parentWindowId) {
      if (this.isSelfChild()) {
        this.multiWindowService.sendMessage(parentWindowId, event, payload);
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
    
    const childWindowId = this.getExistingChildId(this.multiWindowService.getKnownWindows(), estimateId);
    if (!childWindowId) {
      this.writeToConsole(`No children window found for estimateId: ${estimateId}`);
      return;
    }

    if (!this.isSelfParent()) {
      this.writeToConsole(`This window is not registered as a parent for estimateId: ${estimateId}. Cannot send message to child.`);
      return;
    }
    
    this.multiWindowService.sendMessage(childWindowId, event, payload);
  }

  /*
   * Checks if this window has registered a child for the current estimateId.
   * This is used to determine if the graphical takeoff window is already opened for the current estimate.
   */
  hasRegisteredChild() : boolean {
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      return false;
    }

    return !!this.getExistingChildId(this.multiWindowService.getKnownWindows(), estimateId);
  }

  private updateRelations(windows: KnownAppWindow[]) {
    const estimateId = this.getEstimateId();
    if (!estimateId) {
      // This window is not registered to any estimate, so it doesn't need notifications
      return;
    }

    const newParentId = this.getExistingParentId(windows, estimateId);
    const newChildId = this.getExistingChildId(windows, estimateId);

    const isCachedConnected = !!this.cachedRelation.parentId && !!this.cachedRelation.childId;
    let isConnected = !!newParentId && !!newChildId;

    const selfIsParent = this.isSelfParent();
    const selfIsChild = this.isSelfChild();

    // If self is a parent and it doesn't have a current child, it means the child has yet to be opened.
    // But if the child was already cached, it means it was disconnected.
    if (selfIsParent && this.cachedRelation.childId && !newChildId) {
      this.writeToConsole(`The child window for estimateId: ${estimateId} has been closed. Unregistering as parent and registering as listener.`);

      // Successfully register as listener
      this.multiWindowService.name = estimateId;
    }

    if (selfIsChild && !newParentId) {
      this.writeToConsole(`Parent window for estimateId: ${estimateId} has been closed. Unregistering as child.`);
      this.unregister();
    }

    this.writeToConsole(`Updating cached relation for estimateId: ${estimateId}. Previous parentId: ${this.cachedRelation.parentId}, New parentId: ${newParentId}, Previous childId: ${this.cachedRelation.childId}, New childId: ${newChildId}`);
    this.cachedRelation.parentId = newParentId;
    this.cachedRelation.childId = newChildId;

    if (isCachedConnected !== isConnected) {
      this.writeToConsole(`Communication status changed for estimateId: ${estimateId}. Is connected: ${isConnected}`);
      this.multiWindowRelationStatusSubject$.next({
        estimateId: estimateId,
        isConnected: isConnected,
        selfWasParent: selfIsParent,
        selfWasChild: selfIsChild
      });
    }
  }

  private getExistingParentId(knownWindows: KnownAppWindow[], estimateId: string): string | null {
    const parentIds = this.getParentsForEstimateId(knownWindows, estimateId);
    if (parentIds.length > 1) {
      console.error(`MultiWindowManager: More than one parent found for estimateId: ${estimateId}. This is not supported.`);
    }

    return parentIds.length > 0 ? parentIds[0] : null;
  }

  private getParentsForEstimateId(knownWindows: KnownAppWindow[], estimateId: string): string[] {
    return knownWindows.filter(window => window.name.startsWith(estimateId) && this.isParent(window.name)).map(window => window.id);
  }
  
  private getExistingChildId(knownWindows: KnownAppWindow[], estimateId: string): string | null {
    const childIds = this.getChildrenForEstimateId(knownWindows, estimateId);
    if (childIds.length > 1) {
      console.error(`MultiWindowManager: More than one child found for estimateId: ${estimateId}. This is not supported.`);
    }

    return childIds.length > 0 ? childIds[0] : null;
  }

  private getChildrenForEstimateId(knownWindows: KnownAppWindow[], estimateId: string): string[] {
    return knownWindows.filter(window => window.name.startsWith(estimateId) && this.isChild(window.name)).map(window => window.id);
  }

  private getListenersForEstimateId(knownWindows: KnownAppWindow[], estimateId: string): string[] {
    return knownWindows.filter(window => window.name.startsWith(estimateId) && !this.isParent(window.name) && !this.isChild(window.name)).map(window => window.id);
  }

  private getEstimateId() : string | null
  {
    if (!this.multiWindowService.name) {
      return null;
    }
    
    const parts = this.multiWindowService.name.split(';');
    return parts.length > 0 ? parts[0] : null;
  }

  private isSelfParent(): boolean {
    return this.isParent(this.multiWindowService.name);
  }

  private isParent(windowName: string): boolean {
    return windowName.endsWith(this.parentSuffix);
  }

  private isSelfChild(): boolean {
    return this.isChild(this.multiWindowService.name);
  }

  private isChild(windowName: string): boolean {
    return windowName.endsWith(this.childSuffix);
  }
  
  private writeToConsole(...args: unknown[]): void {
    if (this.isLoggingEnabled) {
      console.log(`${new Date().toISOString()}: MultiWindowManager ${this.multiWindowService.id}:`, ...args);
    }
  }

}