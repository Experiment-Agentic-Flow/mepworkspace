import { Component, input, output, signal, computed, ContentChild, TemplateRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export type DockedPanelPosition = 'left' | 'right' | 'top' | 'bottom';

/**
 * DockedPanelContainerComponent
 * 
 * A reusable container for docked panels with attached toolbars.
 * Supports positioning on any edge (left, right, top, bottom) with proper animations.
 * The toolbar stays visible while the panel slides in/out.
 * 
 * Usage:
 * ```html
 * <modus-wc-docked-panel-container
 *   [position]="'right'"
 *   [panelSize]="374"
 *   [isOpen]="isOpen()"
 *   (openChange)="onOpenChange($event)">
 *   
 *   <ng-template #toolbar>
 *     <modus-wc-floating-toolbar [items]="items" ... />
 *   </ng-template>
 *   
 *   <ng-template #panel>
 *     <modus-wc-side-panel ...>
 *       Panel content here
 *     </modus-wc-side-panel>
 *   </ng-template>
 * </modus-wc-docked-panel-container>
 * ```
 */
@Component({
  selector: 'modus-wc-docked-panel-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './docked-panel-container.component.html',
  styleUrls: ['./docked-panel-container.component.scss'],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
    '[class.position-top]': 'position() === "top"',
    '[class.position-bottom]': 'position() === "bottom"',
  }
})
export class ModusWcDockedPanelContainerComponent implements AfterViewInit {
  // Content templates
  @ContentChild('toolbar') toolbarTemplate!: TemplateRef<unknown>;
  @ContentChild('panel') panelTemplate!: TemplateRef<unknown>;
  
  // Inputs
  /** Position of the docked panel: 'left', 'right', 'top', or 'bottom' */
  position = input<DockedPanelPosition>('right');
  
  /** Size of the panel (width for left/right, height for top/bottom) */
  panelSize = input<number>(374);
  
  /** Whether the panel is open */
  isOpen = input<boolean>(false);
  
  /** Animation duration in milliseconds */
  animationDuration = input<number>(300);
  
  // Outputs
  /** Emitted when the panel open state should change */
  openChange = output<boolean>();
  
  // Internal state
  animationsEnabled = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  
  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent slide-in on page load
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
  }
  
  // Container CSS classes
  containerClasses = computed(() => {
    return `position-${this.position()}`;
  });
  
  // Panel size style
  panelSizeStyle = computed(() => {
    const pos = this.position();
    const size = this.panelSize();
    
    if (pos === 'left' || pos === 'right') {
      return { width: `${size}px` };
    } else {
      return { height: `${size}px` };
    }
  });
  
  // Slide transform based on position and open state
  slideTransform = computed(() => {
    if (this.isOpen() && !this.isClosing()) {
      return 'translate(0, 0)';
    }
    
    const pos = this.position();
    const size = this.panelSize();
    
    switch (pos) {
      case 'left':
        // Slide left (negative X) to hide panel, keep toolbar visible
        return `translateX(-${size}px)`;
      case 'right':
        // Slide right (positive X) to hide panel, keep toolbar visible
        return `translateX(${size}px)`;
      case 'top':
        // Slide up (negative Y) to hide panel, keep toolbar visible
        return `translateY(-${size}px)`;
      case 'bottom':
        // Slide down (positive Y) to hide panel, keep toolbar visible
        return `translateY(${size}px)`;
      default:
        return 'translate(0, 0)';
    }
  });
  
  // Animation duration style
  animationDurationStyle = computed(() => {
    return `${this.animationDuration()}ms`;
  });
  
  // Show panel content when open or closing (for animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });
  
  /**
   * Open the panel
   */
  open(): void {
    this.openChange.emit(true);
  }
  
  /**
   * Close the panel with animation
   */
  close(): void {
    this.isClosing.set(true);
    
    setTimeout(() => {
      this.isClosing.set(false);
      this.openChange.emit(false);
    }, this.animationDuration());
  }
  
  /**
   * Toggle panel open/close
   */
  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }
  
  /**
   * Get the recommended toolbar position value for floating-toolbar component.
   * Returns the appropriate position for the toolbar to have correct styling
   * (rounded corners facing away from the panel).
   */
  getToolbarPosition(): string {
    switch (this.position()) {
      case 'left':
        return 'left-center'; // Toolbar on right of panel, rounded on right
      case 'right':
        return 'right-center'; // Toolbar on left of panel, rounded on left
      case 'top':
        return 'top-center'; // Toolbar below panel, rounded on bottom
      case 'bottom':
        return 'bottom-center'; // Toolbar above panel, rounded on top
      default:
        return 'right-center';
    }
  }
  
  /**
   * Get the toolbar orientation based on panel position.
   * Horizontal positions (left/right) use vertical toolbar.
   * Vertical positions (top/bottom) use horizontal toolbar.
   */
  getToolbarOrientation(): 'horizontal' | 'vertical' {
    const pos = this.position();
    return (pos === 'left' || pos === 'right') ? 'vertical' : 'horizontal';
  }
}
