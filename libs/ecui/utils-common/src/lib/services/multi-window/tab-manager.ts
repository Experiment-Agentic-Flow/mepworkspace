import { Injectable, OnDestroy, signal } from '@angular/core';
import { Guid } from 'guid-typescript';

export interface TabInfo {
  // The tab unique identifier, generated when the tab is created
  id: string;  
  // This can be later renamed to sessionId if we find additional use cases for multi-window-communication.
  // At the moment with this name it is a lot clearer what it represents.
  estimateId: string | null;
  role: TabRole | null;
}

export enum TabRole {
  Parent = 'parent',
  Child = 'child',
  Listener = 'listener'
}

export interface TabBroadcastMessage
{
  type: 'DETECT_PRESENCE' | 'ANNOUNCE_PRESENCE' | 'END_PRESENCE' | 'SET_PROPERTIES';
  from: string;
  estimateId: string | null;
  role: TabRole | null;
}

@Injectable({
  providedIn: 'root'
})
export class TabManager implements OnDestroy {
  private readonly ecuiSessionStorageKey_Id = 'ecui-tab-id';
  private readonly ecuiSessionStorageKey_EstimateId = 'ecui-tab-estimate-id';
  private readonly ecuiSessionStorageKey_Role = 'ecui-tab-role';
  private readonly ecuiSessionStorageKey_SessionKey = 'ecui-tab-session-key';

  private readonly isLoggingEnabled = true; // Set to true to enable logging //TODOSS

  private channel: BroadcastChannel;
  private myTab: TabInfo = { id: '', estimateId: null, role: null };
  
  // Use signal so components get the current value immediately
  public otherTabs = signal<TabInfo[]>([]);

  constructor() { //TODOSS - ngZone for message handling in multi-window-manager
    this.writeToConsole('Initializing TabManager');

    // Recover candidate ID from sessionStorage
    const storedId = sessionStorage.getItem(this.ecuiSessionStorageKey_Id);
    const storedEstimateId = sessionStorage.getItem(this.ecuiSessionStorageKey_EstimateId);
    const storedRole = sessionStorage.getItem(this.ecuiSessionStorageKey_Role);
    
    // Generate a unique session key to detect duplicates
    const existingSessionKey = sessionStorage.getItem(this.ecuiSessionStorageKey_SessionKey);
    const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const isReload = navigationEntry?.type === 'reload';
    const sessionKey = isReload && existingSessionKey
      ? existingSessionKey
      : `TAB_SESSION_${Date.now()}_${Math.random()}`;
    if (isReload) {
      this.writeToConsole('Tab reload detected');
    }
    
    // Only treat as duplicate when sessionStorage was copied into a new tab
    // (not on refresh/reload).
    if (storedId && existingSessionKey && !isReload) {
      // This is a duplicated tab - generate new ID
      this.myTab.id = Guid.create().toString();;
      this.myTab.estimateId = null;
      this.myTab.role = null;
      this.writeToConsole('Duplicate tab detected, generating new ID');
    } else {
      // Normal refresh or fresh tab
      this.myTab.id = storedId || Guid.create().toString();
      this.myTab.estimateId = storedEstimateId || null;
      this.myTab.role = this.isTabRole(storedRole) ? storedRole : null;
    }
    
    // Mark this tab as initialized and store the ID
    sessionStorage.setItem(this.ecuiSessionStorageKey_Id, this.myTab.id);
    sessionStorage.setItem(this.ecuiSessionStorageKey_SessionKey, sessionKey);
    sessionStorage.setItem(this.ecuiSessionStorageKey_EstimateId, this.myTab.estimateId);
    sessionStorage.setItem(this.ecuiSessionStorageKey_Role, this.myTab.role);

    this.writeToConsole('My Tab ID is', this.myTab.id);

    this.channel = new BroadcastChannel('ecui_tab_channel');

    this.channel.onmessage = (event) => {
      this.handleMessage(event);
    };

    // Announce presence to other tabs
    this.announcePresence();
    
    // Ask others tabs who is there - defer to next tick to ensure handler is ready
    setTimeout(() => {
      this.writeToConsole('Requesting presence from other tabs');
      const message : TabBroadcastMessage = { type: 'DETECT_PRESENCE', from: this.myTab.id, estimateId: this.myTab.estimateId, role: this.myTab.role };
      this.channel.postMessage(message);
    }, 0);

    // Handle Refresh/Close
    window.addEventListener('beforeunload', () => {
      // Don't remove the ID from sessionStorage here, so it remains if the user is just refreshing.
      const message : TabBroadcastMessage = { type: 'END_PRESENCE', from: this.myTab.id, estimateId: this.myTab.estimateId, role: this.myTab.role };
      this.channel.postMessage(message);
    });
  }

  public setTabProperties(estimateId: string | null, role: TabRole | null): void {
    this.writeToConsole('Setting tab properties to', estimateId, role);

    this.myTab.estimateId = estimateId;
    this.myTab.role = role;
    sessionStorage.setItem(this.ecuiSessionStorageKey_EstimateId, estimateId);
    sessionStorage.setItem(this.ecuiSessionStorageKey_Role, role);
    const message : TabBroadcastMessage = { type: 'SET_PROPERTIES', from: this.myTab.id, estimateId, role };
    this.channel.postMessage(message);
  }

  public getTabInfo(): TabInfo {
    return { ...this.myTab };
  }

  private isTabRole(value: string | null): value is TabRole {
    return value === TabRole.Parent || value === TabRole.Child || value === TabRole.Listener;
  }

  private handleMessage(event: MessageEvent) {
    this.writeToConsole('Received message', event.data);

    const { type, from, estimateId, role } = event.data;

    // Ignore messages from myself
    if (from === this.myTab.id) {
      return;
    }

    const currentTabs = this.otherTabs();

    if (type === 'DETECT_PRESENCE') {
      // A new tab is asking what other tabs are present
      this.writeToConsole(`Responding to DETECT_PRESENCE from ${from}`);
      this.announcePresence();
    } else if (type === 'ANNOUNCE_PRESENCE') {
      this.writeToConsole(`Received ANNOUNCE_PRESENCE from ${from} with estimateId ${estimateId} and role ${role}`);
      // Another tab is announcing itself. Add if it doesn't exist.
      if (!currentTabs.find(t => t.id === from)) {
        this.otherTabs.set([...currentTabs, { id: from, estimateId, role }]);
      }
    } else if (type === 'END_PRESENCE') {
      this.writeToConsole(`Received END_PRESENCE from ${from}`);
      // Remove the tab
      this.otherTabs.set(currentTabs.filter(t => t.id !== from));
    } else if (type === 'SET_PROPERTIES') {
      this.writeToConsole(`Received SET_PROPERTIES from ${from} with estimateId ${estimateId} and role ${role}`);
      // Update the properties
      this.otherTabs.set(currentTabs.map(t => t.id === from ? { ...t, estimateId, role } : t));
    }
  }

  private announcePresence() {
    const message : TabBroadcastMessage = { 
      type: 'ANNOUNCE_PRESENCE', 
      from: this.myTab.id, 
      estimateId: this.myTab.estimateId, 
      role: this.myTab.role };
     this.channel.postMessage(message);
  }

  ngOnDestroy() {
    this.channel.close();
  }

  private writeToConsole(...args: unknown[]): void {
    if (this.isLoggingEnabled) {
      console.log(`${new Date().toISOString()}: TabManager ${this.myTab.id} ${this.myTab.estimateId} ${this.myTab.role}:`, ...args);
    }
  }
}
