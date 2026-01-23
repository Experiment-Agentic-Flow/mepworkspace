import { Subject, Observable } from 'rxjs';
import { TabInfo } from './tab-manager';
import { Message } from './multi-window-manager';

export class MockMultiWindowService {
  public id = 'test-window-id';
  public name = '';
  private mockWindows: TabInfo[] = [];
  private messageSubject = new Subject<Message>();
  private windowsSubject = new Subject<TabInfo[]>();

  constructor() { }

  onWindows(): Observable<TabInfo[]> {
    return this.windowsSubject.asObservable();
  }

  onMessage(): Observable<Message> {
    return this.messageSubject.asObservable();
  }

  sendMessage(windowId: string, event: string, payload?: unknown): void {
    // Mock implementation
  }

  getKnownWindows(): TabInfo[] {
    return this.mockWindows;
  }

  // Test helper methods
  setMockWindows(windows: TabInfo[]): void {
    this.mockWindows = windows;
    this.windowsSubject.next(this.mockWindows);
  }

  simulateMessage(message: Message): void {
    this.messageSubject.next(message);
  }

  // Helper method to create a TabInfo
  createWindow(id: string, name: string): TabInfo {
    return {
      id,
      name
    };
  }
}
