import { TabInfo, TabRole } from './tab-manager';
import { signal } from '@angular/core';

export class MockTabManager {
  public id = 'test-window-id';
  private _estimateId: string | null = null;
  private _role: TabRole | null = null;
  public otherTabs = signal<TabInfo[]>([]);

  constructor() { }

  // Compatibility with the TabManager API used by MultiWindowManager
  public setTabProperties(estimateId: string | null, role: TabRole | null): void {
    this._estimateId = estimateId;
    this._role = role;
  }

  public getTabInfo(): TabInfo {
    return { id: this.id, estimateId: this._estimateId, role: this._role };
  }

  // Test helper methods
  setMockWindows(windows: TabInfo[]): void {
    this.otherTabs.set(windows.filter(w => w.id !== this.id));
  }

  // Helper method to create a TabInfo
  createWindow(id: string, estimateId: string | null, role: TabRole | null): TabInfo {
    return {
      id,
      estimateId,
      role,
    };
  }
}
