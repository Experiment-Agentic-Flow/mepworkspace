import { TabInfo } from './tab-info';
import { TabRole } from './tab-role';
import { signal } from '@angular/core';

export class MockTabManager {
  public id = 'test-window-id';
  private _estimateId: string | null = null;
  private _role: TabRole | null = null;
  public otherTabs = signal<TabInfo[]>([]);

  constructor() {}

  // Compatibility with the TabManager API used by MultiWindowManager
  public setTabProperties(estimateId: string | null, role: TabRole | null): void {
    this._estimateId = estimateId;
    this._role = role;
  }

  public getTabInfo(): TabInfo {
    return { id: this.id, estimateId: this._estimateId, role: this._role };
  }

  // Test helper methods
  public setMockWindows(windows: TabInfo[]): void {
    this.otherTabs.set(windows.filter((w) => w.id !== this.id));
  }
}
