import { Component, input, output, signal, computed, effect, WritableSignal, ElementRef, ViewChild, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidePanelHeaderComponent, SidePanelHeaderAction } from '../../../../../shared/feature/src/lib/components/side-panel-header/side-panel-header.component';
import { PanelMode, PanelPosition, PanelSize, PanelPositionCoords } from '../../interfaces/component-interfaces';

/**
 * Custom Modus Side Panel Component
 * Unified panel component supporting both floating (absolute positioned) and docked (edge-attached) modes
 * 
 * Usage:
 * ```html
 * <modus-wc-side-panel
 *   mode="floating"
 *   position="left"
 *   [isOpen]="panelOpen"
 *   title="Project Data"
 *   [headerActions]="actions"
 *   [resizable]="true"
 *   [draggable]="true"
 *   (panelClose)="onClose()">
 *   <div>Panel content here</div>
 * </modus-wc-side-panel>
 * ```
 */
@Component({
  selector: 'modus-wc-side-panel',
  standalone: true,
  imports: [CommonModule, SidePanelHeaderComponent],
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.scss']
})
export class ModusWcSidePanelComponent implements OnInit, OnDestroy {
  // Inputs
  mode = input<PanelMode>('floating');
  position = input<PanelPosition>('left');
  isOpen = input.required<WritableSignal<boolean>>();
  title = input<string>('');
  headerActions = input<SidePanelHeaderAction[]>([]);
  resizable = input<boolean>(true);
  draggable = input<boolean>(true);
  collapsible = input<boolean>(true);
  minWidth = input<number>(300);
  maxWidth = input<number>(1200);
  minHeight = input<number>(200);
  maxHeight = input<number>(800);
  defaultWidth = input<number>(400);
  defaultHeight = input<number>(500);
  constraintMaxWidth = input<number | undefined>(undefined); // External constraint from coordination service
  constraintMaxHeight = input<number | undefined>(undefined); // External constraint from coordination service
  floatingOffsetX = input<number>(16);
  floatingOffsetY = input<number>(70);
  panelId = input<string>(''); // Unique ID for localStorage persistence
  allowDetach = input<boolean>(false); // Enable/disable detach functionality
  detachedUrl = input<string | undefined>(undefined); // URL for detached window

  // Outputs
  panelClose = output<void>();
  panelCollapse = output<boolean>();
  positionChange = output<PanelPositionCoords>();
  sizeChange = output<PanelSize>();
  layoutChanged = output<PanelPosition>(); // Emitted when position changes (for compatibility with ResizableSidePanel)
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>(); // For compatibility
  panelDetached = output<void>();
  panelAttached = output<void>();

  // Internal state
  panelWidth = signal<number>(this.defaultWidth());
  panelHeight = signal<number>(this.defaultHeight());
  isCollapsed = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  floatingX = signal<number>(this.floatingOffsetX());
  floatingY = signal<number>(this.floatingOffsetY());
  isDetached = signal<boolean>(false);
  private lastPosition: PanelPosition | null = null; // Track position changes
  
  private detachedWindow: Window | null = null;

  // Resize state
  private isResizing = false;
  private startX = 0;
  private startY = 0;
  private startWidth = 0;
  private startHeight = 0;

  // Drag state (for floating mode)
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOffsetX = 0;
  private dragOffsetY = 0;

  private mouseMoveBound = this.onMouseMove.bind(this);
  private mouseUpBound = this.onMouseUp.bind(this);

  @ViewChild('panelElement', { static: false }) panelElement?: ElementRef<HTMLElement>;

  // Computed properties
  panelClasses = computed(() => {
    const classes: string[] = ['modus-side-panel'];
    classes.push(`mode-${this.mode()}`);
    classes.push(`position-${this.position()}`);
    if (this.isCollapsed()) {
      classes.push('collapsed');
    }
    if (this.isClosing()) {
      classes.push('closing');
    }
    return classes.join(' ');
  });
  
  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen()() || this.isClosing();
  });

  panelStyles = computed(() => {
    const styles: { [key: string]: string } = {};
    const mode = this.mode();
    const position = this.position();

    if (mode === 'floating') {
      // Floating mode - position affects both placement and dimensions
      // Use consistent padding on all edges
      const offset = this.floatingOffsetX(); // Use same offset for all edges
      
      if (position === 'left' || position === 'right') {
        // Left/Right: full height, fixed width
        styles['width.px'] = `${this.panelWidth()}`;
        styles['height'] = `calc(100% - ${offset * 2}px)`; // Full height minus padding top/bottom
        styles['top.px'] = `${offset}`;
        styles['bottom.px'] = `${offset}`;
        if (position === 'left') {
          styles['left.px'] = `${offset}`;
          styles['right'] = 'auto';
        } else {
          styles['right.px'] = `${offset}`;
          styles['left'] = 'auto';
        }
      } else {
        // Top/Bottom: full width, fixed height
        styles['width'] = `calc(100% - ${offset * 2}px)`; // Full width minus padding left/right
        styles['height.px'] = `${this.panelHeight()}`;
        styles['left.px'] = `${offset}`;
        styles['right.px'] = `${offset}`;
        if (position === 'top') {
          styles['top.px'] = `${offset}`;
          styles['bottom'] = 'auto';
        } else {
          styles['bottom.px'] = `${offset}`;
          styles['top'] = 'auto';
        }
      }
    } else {
      // Docked mode - position depends on position input
      if (position === 'left' || position === 'right') {
        styles['width.px'] = `${this.panelWidth()}`;
        styles['height'] = '100%';
      } else {
        styles['width'] = '100%';
        styles['height.px'] = `${this.panelHeight()}`;
      }
    }

    return styles;
  });

  resizeHandlePosition = computed(() => {
    const mode = this.mode();
    const position = this.position();

    // Both modes: handle on opposite side of attachment
    if (position === 'right') return 'left';
    if (position === 'left') return 'right';
    if (position === 'bottom') return 'top';
    if (position === 'top') return 'bottom';
    return 'right';
  });

  // Effective max dimensions respecting external constraints
  effectiveMaxWidth = computed(() => {
    const constraintMax = this.constraintMaxWidth();
    const defaultMax = this.maxWidth();
    return constraintMax !== undefined ? Math.min(constraintMax, defaultMax) : defaultMax;
  });

  effectiveMaxHeight = computed(() => {
    const constraintMax = this.constraintMaxHeight();
    const defaultMax = this.maxHeight();
    return constraintMax !== undefined ? Math.min(constraintMax, defaultMax) : defaultMax;
  });

  showResizeHandle = computed(() => {
    return this.resizable() && !this.isCollapsed();
  });

  showDragHandle = computed(() => {
    // Only allow dragging for left/right positions (top/bottom span full width)
    const position = this.position();
    return this.draggable() && 
           this.mode() === 'floating' && 
           !this.isCollapsed() &&
           (position === 'left' || position === 'right');
  });

  computedHeaderActions = computed(() => {
    const actions = [...this.headerActions()];
    
    // Add detach/attach action if enabled
    if (this.allowDetach()) {
      if (this.isDetached()) {
        actions.unshift({ // Add at beginning so it's more visible
          icon: 'close_fullscreen',
          title: 'Return to page',
          action: () => this.attachPanel()
        });
      } else {
        actions.unshift({ // Add at beginning so it's more visible
          icon: 'window_dock_undock',
          title: 'Open in new window',
          action: () => this.detachPanel()
        });
      }
    }
    
    // Add collapse/expand action if enabled
    if (this.collapsible()) {
      actions.push({
        icon: this.isCollapsed() ? 'expand_more' : 'expand_less',
        title: this.isCollapsed() ? 'Expand panel' : 'Collapse panel',
        action: () => this.onToggleCollapse()
      });
    }
    
    return actions;
  });

  constructor() {
    // Load persisted size/position from localStorage
    effect(() => {
      const id = this.panelId() || 'default';
      const savedWidth = localStorage.getItem(`modus-panel-${id}-width`);
      const savedHeight = localStorage.getItem(`modus-panel-${id}-height`);
      const savedX = localStorage.getItem(`modus-panel-${id}-x`);
      const savedY = localStorage.getItem(`modus-panel-${id}-y`);

      if (savedWidth) {
        this.panelWidth.set(Math.max(this.minWidth(), Math.min(this.maxWidth(), parseInt(savedWidth, 10))));
      }
      if (savedHeight) {
        this.panelHeight.set(Math.max(this.minHeight(), Math.min(this.maxHeight(), parseInt(savedHeight, 10))));
      }
      if (savedX && this.mode() === 'floating') {
        this.floatingX.set(parseInt(savedX, 10));
      }
      if (savedY && this.mode() === 'floating') {
        this.floatingY.set(parseInt(savedY, 10));
      }
    });

    // Track position changes for floating mode (no need to update X/Y since CSS handles positioning)
    effect(() => {
      if (this.mode() === 'floating') {
        const position = this.position();
        if (this.lastPosition !== position) {
          this.lastPosition = position;
        }
      }
    });

    // Emit size changes
    effect(() => {
      const width = this.panelWidth();
      const height = this.panelHeight();
      const position = this.position();
      this.sizeChange.emit({ width, height });
      // Also emit resizeChanged for compatibility with ResizableSidePanel
      if (this.isOpen()()) {
        this.resizeChanged.emit({ width, height, layout: position });
      }
    });

    // Emit layoutChanged when position changes
    effect(() => {
      const position = this.position();
      this.layoutChanged.emit(position);
    });
  }

  ngOnInit(): void {
    // Initialize panel dimensions
    this.panelWidth.set(this.defaultWidth());
    this.panelHeight.set(this.defaultHeight());

    // Check if running in detached window
    if (window.opener) {
      this.isDetached.set(true);
    }

    // Set up message listener for cross-window communication
    window.addEventListener('message', this.handleMessage.bind(this));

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

  ngOnDestroy(): void {
    this.stopResize();
    this.stopDrag();
    window.removeEventListener('message', this.handleMessage.bind(this));
  }

  // Resize handlers
  onResizeStart(event: MouseEvent): void {
    if (!this.resizable() || this.isCollapsed()) return;

    event.preventDefault();
    event.stopPropagation();

    this.isResizing = true;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startWidth = this.panelWidth();
    this.startHeight = this.panelHeight();

    document.addEventListener('mousemove', this.mouseMoveBound);
    document.addEventListener('mouseup', this.mouseUpBound);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = this.getResizeCursor();
  }

  private onMouseMove(event: MouseEvent): void {
    if (this.isResizing) {
      this.handleResize(event);
    } else if (this.isDragging) {
      this.handleDrag(event);
    }
  }

  private onMouseUp(): void {
    if (this.isResizing) {
      this.stopResize();
    } else if (this.isDragging) {
      this.stopDrag();
    }
  }

  private handleResize(event: MouseEvent): void {
    const mode = this.mode();
    const position = this.position();
    const handlePos = this.resizeHandlePosition();

    if (position === 'left' || position === 'right') {
      // Horizontal resize for left/right positions
      // Handle is on opposite side, so resize logic depends on handle position
      let delta: number;
      if (handlePos === 'right') {
        // Left panel: dragging right increases width
        delta = event.clientX - this.startX;
      } else {
        // Right panel: dragging left increases width
        delta = this.startX - event.clientX;
      }
      const newWidth = Math.max(
        this.minWidth(),
        Math.min(this.effectiveMaxWidth(), this.startWidth + delta)
      );
      this.panelWidth.set(newWidth);
      this.saveToLocalStorage('width', newWidth.toString());
    } else {
      // Vertical resize for top/bottom positions
      // Handle is on opposite side, so resize logic depends on handle position
      let delta: number;
      if (handlePos === 'bottom') {
        // Top panel: dragging down increases height
        delta = event.clientY - this.startY;
      } else {
        // Bottom panel: dragging up increases height
        delta = this.startY - event.clientY;
      }
      const newHeight = Math.max(
        this.minHeight(),
        Math.min(this.effectiveMaxHeight(), this.startHeight + delta)
      );
      this.panelHeight.set(newHeight);
      this.saveToLocalStorage('height', newHeight.toString());
    }
  }

  private stopResize(): void {
    if (this.isResizing) {
      this.isResizing = false;
      document.removeEventListener('mousemove', this.mouseMoveBound);
      document.removeEventListener('mouseup', this.mouseUpBound);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }
  }

  private getResizeCursor(): string {
    const handlePos = this.resizeHandlePosition();
    if (handlePos === 'left' || handlePos === 'right') return 'ew-resize';
    return 'ns-resize';
  }

  // Drag handlers (floating mode only)
  onDragStart(event: MouseEvent): void {
    if (!this.draggable() || this.mode() !== 'floating' || this.isCollapsed()) return;

    // Only drag from header area
    const target = event.target as HTMLElement;
    if (!target.closest('.panel-header')) return;

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragOffsetX = this.floatingX();
    this.dragOffsetY = this.floatingY();

    document.addEventListener('mousemove', this.mouseMoveBound);
    document.addEventListener('mouseup', this.mouseUpBound);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'move';
  }

  private handleDrag(event: MouseEvent): void {
    // Dragging in floating mode - only allow dragging for left/right positions
    // Top/bottom positions span full width so dragging doesn't make sense
    const position = this.position();
    
    if (position === 'top' || position === 'bottom') {
      // Don't allow dragging for top/bottom - they're full width
      return;
    }

    const deltaX = event.clientX - this.dragStartX;
    const deltaY = event.clientY - this.dragStartY;

    // For left/right, only allow horizontal dragging
    let newX = this.dragOffsetX + deltaX;

    // Constrain to viewport bounds
    const viewportWidth = window.innerWidth;
    const panelWidth = this.panelWidth();
    const offsetX = this.floatingOffsetX();

    if (position === 'left') {
      newX = Math.max(offsetX, Math.min(newX, viewportWidth - panelWidth - offsetX));
    } else {
      // Right position
      newX = Math.max(offsetX, Math.min(newX, viewportWidth - panelWidth - offsetX));
    }

    this.floatingX.set(newX);
    this.saveToLocalStorage('x', newX.toString());

    this.positionChange.emit({ x: newX, y: 0 });
  }

  private stopDrag(): void {
    if (this.isDragging) {
      this.isDragging = false;
      document.removeEventListener('mousemove', this.mouseMoveBound);
      document.removeEventListener('mouseup', this.mouseUpBound);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }
  }

  // Collapse/expand
  onToggleCollapse(): void {
    if (!this.collapsible()) return;
    const newState = !this.isCollapsed();
    this.isCollapsed.set(newState);
    this.panelCollapse.emit(newState);
  }

  // Close handler
  onClose(): void {
    // Start closing animation
    this.isClosing.set(true);
    
    // Wait for animation to complete before actually closing
    setTimeout(() => {
      this.panelClose.emit();
      this.isOpen().set(false);
      this.isClosing.set(false);
    }, 300); // Match animation duration
  }

  // LocalStorage helpers
  private saveToLocalStorage(key: string, value: string): void {
    const id = this.panelId() || 'default';
    localStorage.setItem(`modus-panel-${id}-${key}`, value);
  }

  // Prevent text selection during resize/drag
  @HostListener('selectstart', ['$event'])
  onSelectStart(event: Event): boolean {
    if (this.isResizing || this.isDragging) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  // Detach/Attach functionality (compatible with ResizableSidePanel)
  detachPanel(): void {
    if (!this.allowDetach() || !this.detachedUrl()) {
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

    // Build detached URL
    const baseUrl = window.location.origin;
    let detachedUrl: string;

    if (this.detachedUrl() && this.detachedUrl()!.startsWith('/')) {
      const panelId = this.panelId() || 'side-panel';
      detachedUrl = `${baseUrl}${this.detachedUrl()}?detached=true&panel=${panelId}`;
    } else {
      detachedUrl = 'about:blank';
    }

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
    this.detachedWindow = window.open(detachedUrl, `SidePanel-${this.panelId() || 'default'}`, features);

    if (!this.detachedWindow || this.detachedWindow.closed || typeof this.detachedWindow.closed === 'undefined') {
      console.error('Failed to open detached window (popup blocked?)');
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
                <p>To enable full detachment, create a route for: ${this.detachedUrl() || '/panel-detached'}</p>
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

    this.detachedWindow.focus();
    this.isDetached.set(true);

    // Monitor window close
    const checkClosed = setInterval(() => {
      if (this.detachedWindow?.closed) {
        this.detachedWindow = null;
        this.isDetached.set(false);
        clearInterval(checkClosed);
      }
    }, 1000);
  }

  attachPanel(): void {
    if (window.opener) {
      // We're in the detached window, send message to parent
      const panelId = this.panelId() || 'side-panel';
      window.opener.postMessage({ type: 'ATTACH_REQUEST', source: panelId }, '*');
      window.close();
    } else if (this.detachedWindow && !this.detachedWindow.closed) {
      // We're the parent, close the detached window
      this.detachedWindow.close();
      this.detachedWindow = null;
      this.isDetached.set(false);
      this.panelAttached.emit();
    }
  }

  private handleMessage(event: MessageEvent): void {
    if (!event.data || !event.data.type) return;

    const panelId = this.panelId() || 'side-panel';
    if (event.data.source && event.data.source !== panelId) return;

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

  // Public API methods for compatibility with ResizableSidePanel
  open(): void {
    this.isOpen().set(true);
  }

  close(): void {
    this.isOpen().set(false);
  }

  toggle(): void {
    this.isOpen().set(!this.isOpen()());
  }

  toggleLayout(layout: PanelPosition): void {
    // This would change position, but we use input() so we can't change it directly
    // Emit layoutChanged for compatibility
    this.layoutChanged.emit(layout);
  }

  isHorizontalLayout(): boolean {
    return this.position() === 'left' || this.position() === 'right';
  }

  isVerticalLayout(): boolean {
    return this.position() === 'top' || this.position() === 'bottom';
  }
}
