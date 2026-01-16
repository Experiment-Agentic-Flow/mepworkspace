import { Component, signal, OnInit, OnDestroy, effect, Output, EventEmitter, Input, TemplateRef, ContentChild, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PanelPosition = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'fabui-resizable-side-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resizable-side-panel.component.html',
  styleUrls: ['./resizable-side-panel.component.scss']
})
export class ResizableSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen!: WritableSignal<boolean>;
  @Input() panelLayout: PanelPosition = 'right'; // Default to 'right' side
  @Input() minWidth = 300;
  @Input() maxWidth = 1200;
  @Input() minHeight = 200;
  @Input() maxHeight = 800;
  @Input() defaultWidth = 500;
  @Input() defaultHeight = 400;
  @Input() allowDetach = false; // Enable/disable detach functionality
  @Input() detachedUrl?: string; // URL for detached window (e.g., '/panel-detached')
  
  @Output() layoutChanged = new EventEmitter<PanelPosition>();
  @Output() resizeChanged = new EventEmitter<{ width?: number; height?: number; layout: PanelPosition }>();
  @Output() panelDetached = new EventEmitter<void>();
  @Output() panelAttached = new EventEmitter<void>();
  
  panelWidth = signal(this.defaultWidth);
  panelHeight = signal(this.defaultHeight);
  isDetached = signal(false);
  
  private detachedWindow: Window | null = null;
  
  private isResizing = false;
  private startX = 0;
  private startY = 0;
  private startWidth = 0;
  private startHeight = 0;
  
  private mouseMoveBound = this.onMouseMove.bind(this);
  private mouseUpBound = this.onMouseUp.bind(this);
  
  constructor() {
    // Trigger resize event when panel dimensions change
    effect(() => {
      const width = this.panelWidth();
      const height = this.panelHeight();
      const layout = this.panelLayout;
      const open = this.isOpen();
      
      if (open) {
        this.resizeChanged.emit({ width, height, layout });
      }
    });
  }
  
  ngOnInit(): void {
    // Check if running in detached window
    if (window.opener) {
      this.isDetached.set(true);
    }
    
    // Set up message listener for cross-window communication
    window.addEventListener('message', this.handleMessage.bind(this));
    
    // Load saved layout preference from localStorage
    const savedLayout = localStorage.getItem('resizable-side-panel-layout') as PanelPosition | null;
    if (savedLayout && ['top', 'bottom', 'left', 'right'].includes(savedLayout)) {
      this.panelLayout = savedLayout;
      this.layoutChanged.emit(savedLayout);
    }
    
    // Load saved dimensions
    const savedWidth = localStorage.getItem('resizable-side-panel-width');
    if (savedWidth) {
      this.panelWidth.set(parseInt(savedWidth, 10));
    }
    
    const savedHeight = localStorage.getItem('resizable-side-panel-height');
    if (savedHeight) {
      this.panelHeight.set(parseInt(savedHeight, 10));
    }
    
    // Check if detached window was closed
    if (this.detachedWindow) {
      const checkClosed = setInterval(() => {
        if (this.detachedWindow?.closed) {
          this.detachedWindow = null;
          this.isDetached.set(false);
          clearInterval(checkClosed);
        }
      }, 1000);
    }
  }
  
  open(): void {
    if (this.isOpen) {
      this.isOpen.set(true);
    }
  }
  
  close(): void {
    if (this.isOpen) {
      this.isOpen.set(false);
    }
  }
  
  toggle(): void {
    if (this.isOpen) {
      this.isOpen.set(!this.isOpen());
    }
  }
  
  toggleLayout(layout: PanelPosition): void {
    this.panelLayout = layout;
    localStorage.setItem('resizable-side-panel-layout', layout);
    this.layoutChanged.emit(layout);
  }
  
  // Check if layout is horizontal (left/right)
  isHorizontalLayout(): boolean {
    return this.panelLayout === 'left' || this.panelLayout === 'right';
  }
  
  // Check if layout is vertical (top/bottom)
  isVerticalLayout(): boolean {
    return this.panelLayout === 'top' || this.panelLayout === 'bottom';
  }
  
  onResizeStart(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
    
    if (this.isHorizontalLayout()) {
      // For left/right panels, resize horizontally
      this.startX = event.clientX;
      this.startWidth = this.panelWidth();
      document.body.style.cursor = 'ew-resize';
    } else {
      // For top/bottom panels, resize vertically
      this.startY = event.clientY;
      this.startHeight = this.panelHeight();
      document.body.style.cursor = 'ns-resize';
    }
    
    document.addEventListener('mousemove', this.mouseMoveBound);
    document.addEventListener('mouseup', this.mouseUpBound);
    document.body.style.userSelect = 'none';
  }
  
  private onMouseMove(event: MouseEvent): void {
    if (!this.isResizing) return;
    
    if (this.isHorizontalLayout()) {
      // Calculate delta based on panel position
      let delta: number;
      if (this.panelLayout === 'right') {
        // Right panel: dragging left increases width, dragging right decreases width
        delta = this.startX - event.clientX;
      } else {
        // Left panel: dragging right increases width, dragging left decreases width
        delta = event.clientX - this.startX;
      }
      const newWidth = Math.max(this.minWidth, Math.min(this.maxWidth, this.startWidth + delta));
      this.panelWidth.set(newWidth);
      localStorage.setItem('resizable-side-panel-width', newWidth.toString());
    } else {
      // Calculate delta based on panel position
      let delta: number;
      if (this.panelLayout === 'bottom') {
        // Bottom panel: dragging up increases height, dragging down decreases height
        delta = this.startY - event.clientY;
      } else {
        // Top panel: dragging down increases height, dragging up decreases height
        delta = event.clientY - this.startY;
      }
      const newHeight = Math.max(this.minHeight, Math.min(this.maxHeight, this.startHeight + delta));
      this.panelHeight.set(newHeight);
      localStorage.setItem('resizable-side-panel-height', newHeight.toString());
    }
  }
  
  private onMouseUp(): void {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.mouseMoveBound);
    document.removeEventListener('mouseup', this.mouseUpBound);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }
  
  /**
   * Detach panel to a new window
   */
  detachPanel(): void {
    console.log('🔵 detachPanel() called', { allowDetach: this.allowDetach, detachedUrl: this.detachedUrl });
    
    if (!this.allowDetach || !this.detachedUrl) {
      console.warn('Detach functionality is not enabled or detachedUrl is not provided');
      return;
    }
    
    if (this.isDetached()) {
      // Already detached, focus existing window
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.detachedWindow.focus();
      }
      return;
    }
    
    // Emit event before opening window
    this.panelDetached.emit();
    
    // Calculate window dimensions
    const width = Math.min(1400, window.screen.availWidth * 0.7);
    const height = Math.min(900, window.screen.availHeight * 0.8);
    const left = Math.max(0, (window.screen.availWidth - width) / 2);
    const top = Math.max(0, (window.screen.availHeight - height) / 2);
    
    // Build detached URL - use about:blank if no route exists (for demo purposes)
    const baseUrl = window.location.origin;
    let detachedUrl: string;
    
    // If detachedUrl is provided, use it; otherwise use about:blank for demo
    if (this.detachedUrl && this.detachedUrl.startsWith('/')) {
      detachedUrl = `${baseUrl}${this.detachedUrl}?detached=true&panel=resizable-side-panel`;
    } else {
      // Fallback: open blank window with panel content (for demo without route)
      detachedUrl = 'about:blank';
    }
    
    console.log('🚀 Opening detached window:', detachedUrl);
    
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
    
    // Open detached window
    this.detachedWindow = window.open(detachedUrl, 'ResizableSidePanel', features);
    
    // Check if window was blocked or failed to open
    if (!this.detachedWindow || this.detachedWindow.closed || typeof this.detachedWindow.closed === 'undefined') {
      console.error('❌ Failed to open detached window (popup blocked?)');
      alert('Failed to open detached window. Please allow popups for this site.');
      return;
    }
    
    // If using about:blank, write content to the window
    if (detachedUrl === 'about:blank' && this.detachedWindow) {
      try {
        this.detachedWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Detached Panel</title>
            <style>
              body { margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
              .detached-panel-container { width: 100vw; height: 100vh; display: flex; flex-direction: column; }
              .detached-panel-header { padding: 1rem; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
              .detached-panel-content { flex: 1; padding: 1rem; overflow: auto; }
            </style>
          </head>
          <body>
            <div class="detached-panel-container">
              <div class="detached-panel-header">
                <h2>Detached Panel</h2>
                <p>This panel was detached from the main window. Close this window to reattach.</p>
              </div>
              <div class="detached-panel-content">
                <p>In a production environment, this would render the actual panel content.</p>
                <p>To enable full detachment, create a route for: ${this.detachedUrl || '/panel-detached'}</p>
              </div>
            </div>
          </body>
          </html>
        `);
        this.detachedWindow.document.close();
      } catch (error) {
        console.error('Error writing to detached window:', error);
      }
    }
    
    console.log('✅ Detached window opened successfully');
    this.detachedWindow.focus();
    this.isDetached.set(true);
    
    // Monitor window close
    const checkClosed = setInterval(() => {
      if (this.detachedWindow?.closed) {
        console.log('🔴 Detached window was closed');
        this.detachedWindow = null;
        this.isDetached.set(false);
        clearInterval(checkClosed);
      }
    }, 1000);
  }
  
  /**
   * Attach panel back to main window
   */
  attachPanel(): void {
    if (window.opener) {
      // We're in the detached window, send message to parent
      window.opener.postMessage({ type: 'ATTACH_REQUEST', source: 'resizable-side-panel' }, '*');
      window.close();
    } else if (this.detachedWindow && !this.detachedWindow.closed) {
      // We're the parent, close the detached window
      this.detachedWindow.close();
      this.detachedWindow = null;
      this.isDetached.set(false);
      this.panelAttached.emit();
    }
  }
  
  /**
   * Handle cross-window messages
   */
  private handleMessage(event: MessageEvent): void {
    if (!event.data || !event.data.type) return;
    
    // Only handle messages for this panel
    if (event.data.source && event.data.source !== 'resizable-side-panel') return;
    
    switch (event.data.type) {
      case 'ATTACH_REQUEST':
        if (this.detachedWindow && !this.detachedWindow.closed) {
          this.detachedWindow.close();
          this.detachedWindow = null;
          this.isDetached.set(false);
          this.panelAttached.emit();
        }
        break;
    }
  }
  
  ngOnDestroy(): void {
    // Clean up event listeners
    document.removeEventListener('mousemove', this.mouseMoveBound);
    document.removeEventListener('mouseup', this.mouseUpBound);
    window.removeEventListener('message', this.handleMessage.bind(this));
  }
}
