import { KnownAppWindow, Message } from 'ngx-multi-window';
import { Subject, Observable } from 'rxjs';

export class MockMultiWindowService {
  public id = 'test-window-id';
  public name = '';
  private mockWindows: KnownAppWindow[] = [];
  private messageSubject = new Subject<Message>();
  private windowsSubject = new Subject<KnownAppWindow[]>();

  constructor() { }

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
