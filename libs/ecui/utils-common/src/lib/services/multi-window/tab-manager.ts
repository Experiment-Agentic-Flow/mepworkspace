import { Injectable, OnDestroy, signal } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';

export interface TabInfo {
  id: string;
  name: string;
}

@Injectable({
  providedIn: 'root'
})
export class TabManager implements OnDestroy {
  private readonly isLoggingEnabled = true; // Set to true to enable logging //TODOSS

  private channel: BroadcastChannel;
  private myTab: TabInfo = { id: '', name: '' };
  
  // Use signal so components get the current value immediately
  public otherTabs = signal<TabInfo[]>([]);

  constructor() { //TODOSS - ngZone for message handling in multi-window-manager
    this.writeToConsole('Initializing TabManager');

    // Recover candidate ID from sessionStorage
    const storedId = sessionStorage.getItem('TAB_ID');
    const storedName = sessionStorage.getItem('TAB_NAME');
    
    // Generate a unique session key to detect duplicates
    const existingSessionKey = sessionStorage.getItem('TAB_SESSION_KEY');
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
      this.myTab.id = uuidv4();
      this.myTab.name = '';
      this.writeToConsole('Duplicate tab detected, generating new ID');
    } else {
      // Normal refresh or fresh tab
      this.myTab.id = storedId || uuidv4();
      this.myTab.name = storedName || '';
    }
    
    // Mark this tab as initialized and store the ID
    sessionStorage.setItem('TAB_ID', this.myTab.id);
    sessionStorage.setItem('TAB_SESSION_KEY', sessionKey);
    sessionStorage.setItem('TAB_NAME', this.myTab.name);

    this.writeToConsole('My Tab ID is', this.myTab.id);

    this.channel = new BroadcastChannel('app_tab_channel');

    this.channel.onmessage = (event) => {
      this.handleMessage(event);
    };

    // 2. Announce presence
    this.announcePresence();
    
    // 3. Ask others who is there - defer to next tick to ensure handler is ready
    setTimeout(() => {
      this.writeToConsole('Requesting presence from other tabs');
      this.channel.postMessage({ type: 'DETECT_PRESENCE', from: this.myTab.id, name: this.myTab.name });
    }, 0);

    // 4. Handle Refresh/Close
    window.addEventListener('beforeunload', () => {
      this.channel.postMessage({ type: 'END_PRESENCE', from: this.myTab.id, name: this.myTab.name });
      // We do NOT remove the ID from sessionStorage here, so it remains if the user is just refreshing.
    });
  }

  public setTabName(name: string): void {
    this.writeToConsole('Setting tab name to', name);

    this.myTab.name = name;
    sessionStorage.setItem('TAB_NAME', name);
    this.channel.postMessage({ type: 'SET_NAME', from: this.myTab.id, name });
  }

  public getTabInfo(): TabInfo {
    return { ...this.myTab };
  }

  private handleMessage(event: MessageEvent) {
    this.writeToConsole('Received message', event.data);

    const { type, from, name } = event.data;

    // Ignore messages from myself
    if (from === this.myTab.id) {
      return;
    }

    const currentTabs = this.otherTabs();

    if (type === 'DETECT_PRESENCE') {
      // Someone is asking who is here. Reply.
      this.writeToConsole(`Responding to DETECT_PRESENCE from ${from}`);
      this.channel.postMessage({ type: 'ANNOUNCE_PRESENCE', from: this.myTab.id, name: this.myTab.name });
    } else if (type === 'ANNOUNCE_PRESENCE') {
      this.writeToConsole(`Received ANNOUNCE_PRESENCE from ${from} with name ${name}`);
      // Someone is announcing themselves. Add if not exists.
      if (!currentTabs.find(t => t.id === from)) {
        this.otherTabs.set([...currentTabs, { id: from, name }]);
      }
    } else if (type === 'END_PRESENCE') {
      this.writeToConsole(`Received END_PRESENCE from ${from}`);
      // Remove the tab
      this.otherTabs.set(currentTabs.filter(t => t.id !== from));
    } else if (type === 'SET_NAME') {
      this.writeToConsole(`Received SET_NAME from ${from} with name ${name}`);
      // Update the name
      this.otherTabs.set(currentTabs.map(t => t.id === from ? { ...t, name } : t));
    }
  }

  private announcePresence() {
     this.channel.postMessage({ type: 'ANNOUNCE_PRESENCE', from: this.myTab.id, name: this.myTab.name });
  }

  ngOnDestroy() {
    this.channel.close();
  }

  private writeToConsole(...args: unknown[]): void {
    if (this.isLoggingEnabled) {
      console.log(`${new Date().toISOString()}: TabManager ${this.myTab.id} ${this.myTab.name}:`, ...args);
    }
  }
}
