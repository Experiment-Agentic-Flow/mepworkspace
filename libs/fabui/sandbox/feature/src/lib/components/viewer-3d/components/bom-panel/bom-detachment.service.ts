import { Injectable, signal } from '@angular/core';
import { BOMItem, WorkPackage, Spool, BOMAssembly } from './bom.models';

// Cross-window communication message types
type MessageType = 'BOM_SELECT' | 'BOM_HIGHLIGHT' | 'BOM_DATA' | 'VIEWER_READY' | 'DETACH_REQUEST' | 'ATTACH_REQUEST';

interface WindowMessage {
  type: MessageType;
  payload?: any;
}

/**
 * Service to handle BOM panel detachment and cross-window communication
 */
@Injectable({
  providedIn: 'root'
})
export class BomDetachmentService {
  private detachedWindow: Window | null = null;
  readonly isDetached = signal(false);
  private messageHandlers = new Map<MessageType, (payload: any) => void>();
  
  /**
   * Initialize detachment service and set up message listeners
   */
  initialize(): void {
    // Check if this is running in a detached window
    if (window.opener) {
      this.isDetached.set(true);
      // Notify parent that we're ready
      window.opener.postMessage({ type: 'VIEWER_READY' }, '*');
    }
  }
  
  /**
   * Clean up when service is destroyed
   */
  cleanup(): void {
    // Don't close the detached window - let user close it explicitly
  }
  
  /**
   * Register a message handler for a specific message type
   */
  onMessage(type: MessageType, handler: (payload: any) => void): void {
    this.messageHandlers.set(type, handler);
  }
  
  /**
   * Handle incoming cross-window messages
   */
  handleMessage(event: MessageEvent<WindowMessage>): void {
    if (!event.data || !event.data.type) return;
    
    console.log('📨 Message received:', event.data.type, event.data.payload);
    
    const handler = this.messageHandlers.get(event.data.type);
    if (handler) {
      handler(event.data.payload);
    }
  }
  
  /**
   * Send a message to the detached window or parent window
   */
  sendMessage(type: MessageType, payload?: any): void {
    const message: WindowMessage = { type, payload };
    
    // If we're in the detached window, send to parent (opener)
    if (window.opener && !window.opener.closed) {
      console.log('📤 Detached → Parent:', type, payload);
      window.opener.postMessage(message, '*');
      return;
    }
    
    // If we're in the parent, send to detached window
    if (this.detachedWindow && !this.detachedWindow.closed) {
      console.log('📤 Parent → Detached:', type, payload);
      this.detachedWindow.postMessage(message, '*');
    }
  }
  
  /**
   * Detach the BOM panel into a new window
   */
  detachPanel(): Window | null {
    if (this.detachedWindow && !this.detachedWindow.closed) {
      console.log('⚠️ Panel already detached, focusing existing window');
      this.detachedWindow.focus();
      return this.detachedWindow;
    }
    
    // Window features for detached panel
    const width = Math.min(1400, window.screen.availWidth * 0.7);
    const height = Math.min(900, window.screen.availHeight * 0.8);
    const left = Math.max(0, (window.screen.availWidth - width) / 2);
    const top = Math.max(0, (window.screen.availHeight - height) / 2);
    
    const features = [
      `width=${width}`,
      `height=${height}`,
      `left=${left}`,
      `top=${top}`,
      'menubar=no',
      'toolbar=no',
      'location=no',
      'status=yes',
      'resizable=yes',
      'scrollbars=yes'
    ].join(',');
    
    // Get current route for BOM panel
    const currentUrl = window.location.href;
    const baseUrl = currentUrl.split('?')[0].split('#')[0];
    
    // Create URL for detached window
    let detachedUrl = baseUrl;
    
    // If we're already on a page with BOM, use same page
    // Otherwise, create a dedicated BOM view route
    if (currentUrl.includes('/sandbox/') || currentUrl.includes('/viewer')) {
      detachedUrl = currentUrl;
    } else {
      // Fallback to current page
      detachedUrl = currentUrl;
    }
    
    // Add detached=true query param
    const separator = detachedUrl.includes('?') ? '&' : '?';
    detachedUrl += `${separator}detached=true&panel=bom`;
    
    console.log('🚀 Opening detached window:', detachedUrl);
    
    // Open new window
    this.detachedWindow = window.open(detachedUrl, 'BOM_Panel', features);
    
    if (this.detachedWindow) {
      console.log('✅ Detached window opened successfully');
      
      // Focus the new window
      this.detachedWindow.focus();
      
      // Set up a listener for when the window closes
      const checkClosed = setInterval(() => {
        if (this.detachedWindow?.closed) {
          console.log('🔴 Detached window was closed');
          this.detachedWindow = null;
          this.isDetached.set(false);
          clearInterval(checkClosed);
        }
      }, 1000);
      
      this.isDetached.set(true);
    } else {
      console.error('❌ Failed to open detached window (popup blocked?)');
      alert('Failed to open detached window. Please allow popups for this site.');
    }
    
    return this.detachedWindow;
  }
  
  /**
   * Re-attach the BOM panel to the main window
   */
  attachPanel(): void {
    if (this.detachedWindow && !this.detachedWindow.closed) {
      console.log('🔄 Closing detached window to re-attach');
      this.detachedWindow.close();
      this.detachedWindow = null;
    }
    this.isDetached.set(false);
  }
  
  /**
   * Check if currently in detached mode
   */
  isInDetachedMode(): boolean {
    return !!window.opener;
  }
  
  /**
   * Get the message handler bound function for addEventListener
   */
  getMessageHandler(): (event: MessageEvent<WindowMessage>) => void {
    return this.handleMessage.bind(this);
  }
}
