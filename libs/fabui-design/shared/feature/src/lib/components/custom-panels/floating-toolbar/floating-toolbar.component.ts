import { Component, input, output, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton, ModusWcTooltip, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { FloatingToolbarItem, ToolbarPosition, ToolbarOrientation, ToolbarVariant, MOBILE_BREAKPOINT } from '../component-interfaces';

// Re-export types for convenience
export { FloatingToolbarItem, ToolbarPosition, ToolbarOrientation, ToolbarVariant, MOBILE_BREAKPOINT } from '../component-interfaces';

/**
 * Custom Modus Floating Toolbar Component
 * A floating toolbar that can be positioned anywhere on the screen
 * 
 * Features:
 * - Multiple positioning options (top-left, top-right, bottom-left, bottom-right, center positions, custom)
 * - Horizontal or vertical orientation
 * - Compact mode for smaller buttons
 * - Optional labels below icons
 * - Draggable (can be repositioned by user)
 * - Rounded corners (optional)
 * - Elevated shadow (optional)
 * - Docked mode (attaches to container edge like side panel toolbar)
 * - Background variants (white, light-gray, light-blue, gray)
 * 
 * Usage:
 * ```html
 * <!-- Standard Floating Toolbar -->
 * <modus-wc-floating-toolbar
 *   [items]="toolbarItems"
 *   position="top-left"
 *   orientation="horizontal"
 *   (itemClick)="onToolbarItemClick($event)">
 * </modus-wc-floating-toolbar>
 * 
 * <!-- Docked Toolbar (attached to container edge) -->
 * <modus-wc-floating-toolbar
 *   [items]="toolbarItems"
 *   position="custom"
 *   orientation="vertical"
 *   [docked]="true"
 *   [variant]="'light-gray'"
 *   [customX]="0"
 *   [customY]="null"
 *   [compact]="true"
 *   (itemClick)="onToolbarItemClick($event)">
 * </modus-wc-floating-toolbar>
 * ```
 */
@Component({
  selector: 'modus-wc-floating-toolbar',
  standalone: true,
  imports: [CommonModule, ModusWcButton, ModusWcTooltip, ModusWcIcon],
  templateUrl: './floating-toolbar.component.html',
  styleUrls: ['./floating-toolbar.component.scss']
})
export class ModusWcFloatingToolbarComponent implements OnInit, OnDestroy {
  // Inputs
  items = input<FloatingToolbarItem[]>([]);
  position = input<ToolbarPosition>('top-left');
  orientation = input<ToolbarOrientation>('horizontal');
  offsetX = input<number>(8);
  offsetY = input<number>(16);
  customX = input<number | null>(null);
  customY = input<number | null>(null);
  draggable = input<boolean>(false);
  compact = input<boolean>(false);
  showLabels = input<boolean>(false);
  rounded = input<boolean>(true);
  elevated = input<boolean>(true);
  docked = input<boolean>(false);
  variant = input<'white' | 'light-gray' | 'light-blue' | 'blue' | 'gray'>('white');
  ariaLabel = input<string>('Floating toolbar');
  
  // FAB mode inputs - for mobile floating action button behavior
  /** Enable FAB (Floating Action Button) mode - renders as compact floating cluster */
  fabMode = input<boolean>(false);
  /** FAB position corner when in FAB mode */
  fabPosition = input<'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'>('bottom-right');
  /** Offset from edge in FAB mode (respects safe areas) */
  fabOffset = input<number>(16);
  /** Whether FAB is currently expanded to show all items */
  fabExpanded = input<boolean>(true);
  
  // Outputs
  itemClick = output<FloatingToolbarItem>();
  positionChange = output<{ x: number; y: number }>();

  // Internal state
  currentX = signal<number>(0);
  currentY = signal<number>(0);
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private initialX = 0;
  private initialY = 0;

  private mouseMoveBound = this.onMouseMove.bind(this);
  private mouseUpBound = this.onMouseUp.bind(this);

  // Computed classes
  toolbarClasses = computed(() => {
    const classes: string[] = ['floating-toolbar'];
    
    // FAB mode overrides many other settings
    if (this.fabMode()) {
      classes.push('fab-mode');
      classes.push(`fab-${this.fabPosition()}`);
      if (!this.fabExpanded()) {
        classes.push('fab-collapsed');
      }
      // FAB mode is always compact and rounded
      classes.push('compact');
      classes.push('rounded');
      classes.push('elevated');
      // Use horizontal orientation for bottom positions, vertical for side positions
      const fabPos = this.fabPosition();
      if (fabPos === 'bottom-right' || fabPos === 'bottom-left') {
        classes.push('orientation-horizontal');
      } else {
        classes.push('orientation-vertical');
      }
      classes.push(`variant-${this.variant()}`);
    } else {
      // Standard toolbar mode
      classes.push(`position-${this.position()}`);
      classes.push(`orientation-${this.orientation()}`);
      classes.push(`variant-${this.variant()}`);
      
      if (this.compact()) {
        classes.push('compact');
      }
      
      if (this.showLabels()) {
        classes.push('with-labels');
      }
      
      if (this.rounded()) {
        classes.push('rounded');
      }
      
      if (this.elevated()) {
        classes.push('elevated');
      }
      
      if (this.docked()) {
        classes.push('docked');
      }
      
      if (this.draggable()) {
        classes.push('draggable');
      }
    }
    
    if (this.isDragging) {
      classes.push('dragging');
    }
    
    return classes.join(' ');
  });

  // Computed styles for positioning
  toolbarStyles = computed(() => {
    const styles: { [key: string]: string } = {};
    
    // When docked (embedded in parent layout), skip all inline positioning —
    // let CSS handle it via position: relative and the parent's flex layout.
    if (this.docked()) {
      return styles;
    }
    
    // FAB mode positioning
    if (this.fabMode()) {
      const fabPos = this.fabPosition();
      const offset = this.fabOffset();
      
      // Use CSS env() for safe area on devices with notches/home indicators
      switch (fabPos) {
        case 'bottom-right':
          styles['position'] = 'fixed';
          styles['bottom'] = `max(${offset}px, calc(${offset}px + env(safe-area-inset-bottom)))`;
          styles['right'] = `${offset}px`;
          styles['left'] = 'auto';
          styles['top'] = 'auto';
          break;
        case 'bottom-left':
          styles['position'] = 'fixed';
          styles['bottom'] = `max(${offset}px, calc(${offset}px + env(safe-area-inset-bottom)))`;
          styles['left'] = `${offset}px`;
          styles['right'] = 'auto';
          styles['top'] = 'auto';
          break;
        case 'top-right':
          styles['position'] = 'fixed';
          styles['top'] = `max(${offset}px, calc(${offset}px + env(safe-area-inset-top)))`;
          styles['right'] = `${offset}px`;
          styles['left'] = 'auto';
          styles['bottom'] = 'auto';
          break;
        case 'top-left':
          styles['position'] = 'fixed';
          styles['top'] = `max(${offset}px, calc(${offset}px + env(safe-area-inset-top)))`;
          styles['left'] = `${offset}px`;
          styles['right'] = 'auto';
          styles['bottom'] = 'auto';
          break;
      }
      
      return styles;
    }
    
    // Standard toolbar positioning
    const pos = this.position();
    const offsetX = this.offsetX();
    const offsetY = this.offsetY();
    
    // If custom position is set and we have custom coordinates
    if (pos === 'custom' && this.customX() !== null) {
      styles['left'] = `${this.customX()}px`;
      if (this.customY() !== null) {
        styles['top'] = `${this.customY()}px`;
      } else {
        // Auto-center vertically when only customX is provided
        styles['top'] = '50%';
        styles['transform'] = 'translateY(-50%)';
      }
      return styles;
    }
    
    // If dragging is enabled and position has been changed
    if (this.draggable() && (this.currentX() !== 0 || this.currentY() !== 0)) {
      styles['left'] = `${this.currentX()}px`;
      styles['top'] = `${this.currentY()}px`;
      styles['right'] = 'auto';
      styles['bottom'] = 'auto';
      return styles;
    }
    
    // Predefined positions
    switch (pos) {
      case 'top-left':
        styles['top'] = `${offsetY}px`;
        styles['left'] = `${offsetX}px`;
        break;
      case 'top-center':
        styles['top'] = `${offsetY}px`;
        styles['left'] = '50%';
        styles['transform'] = 'translateX(-50%)';
        break;
      case 'top-right':
        styles['top'] = `${offsetY}px`;
        styles['right'] = `${offsetX}px`;
        break;
      case 'bottom-left':
        styles['bottom'] = `${offsetY}px`;
        styles['left'] = `${offsetX}px`;
        break;
      case 'bottom-center':
        styles['bottom'] = `${offsetY}px`;
        styles['left'] = '50%';
        styles['transform'] = 'translateX(-50%)';
        break;
      case 'bottom-right':
        styles['bottom'] = `${offsetY}px`;
        styles['right'] = `${offsetX}px`;
        break;
      case 'left-center':
        styles['left'] = `${offsetX}px`;
        styles['top'] = '50%';
        styles['transform'] = 'translateY(-50%)';
        break;
      case 'right-center':
        styles['right'] = `${offsetX}px`;
        styles['top'] = '50%';
        styles['transform'] = 'translateY(-50%)';
        break;
    }
    
    return styles;
  });

  ngOnInit(): void {
    // Initialize position based on custom coordinates if provided
    if (this.position() === 'custom' && this.customX() !== null && this.customY() !== null) {
      this.currentX.set(this.customX()!);
      this.currentY.set(this.customY()!);
    }
  }

  ngOnDestroy(): void {
    this.stopDrag();
  }

  onItemClick(item: FloatingToolbarItem): void {
    if (item.disabled) {
      return;
    }
    this.itemClick.emit(item);
  }

  getItemClasses(item: FloatingToolbarItem): string {
    const classes: string[] = ['toolbar-item'];
    
    if (item.active) {
      classes.push('active');
    }
    
    if (item.disabled) {
      classes.push('disabled');
    }
    
    if (item.divider) {
      classes.push('has-divider');
    }
    
    // Add filter indicator class if filters are active (badge > 0 means filters active)
    // Note: badge is used as a flag (0 = no filters, >0 = filters active) for the indicator
    if (item.id === 'filters' && item.badge !== undefined && item.badge > 0) {
      classes.push('filter-has-active');
    }
    
    return classes.join(' ');
  }

  // Drag functionality
  onDragStart(event: MouseEvent): void {
    if (!this.draggable()) {
      return;
    }
    
    // Don't start dragging if clicking on a toolbar item
    const target = event.target as HTMLElement;
    if (target.closest('.toolbar-item')) {
      return;
    }
    
    event.preventDefault();
    event.stopPropagation();
    
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    
    // Get current element position
    const element = (event.target as HTMLElement).closest('.floating-toolbar') as HTMLElement;
    if (element) {
      const rect = element.getBoundingClientRect();
      this.initialX = rect.left;
      this.initialY = rect.top;
    }
    
    document.addEventListener('mousemove', this.mouseMoveBound);
    document.addEventListener('mouseup', this.mouseUpBound);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }

  private onMouseMove(event: MouseEvent): void {
    if (!this.isDragging) {
      return;
    }
    
    const deltaX = event.clientX - this.dragStartX;
    const deltaY = event.clientY - this.dragStartY;
    
    const newX = this.initialX + deltaX;
    const newY = this.initialY + deltaY;
    
    // Constrain to viewport
    const maxX = window.innerWidth - 50;
    const maxY = window.innerHeight - 50;
    
    this.currentX.set(Math.max(0, Math.min(maxX, newX)));
    this.currentY.set(Math.max(0, Math.min(maxY, newY)));
  }

  private onMouseUp(): void {
    this.stopDrag();
    
    // Emit position change
    if (this.draggable() && (this.currentX() !== 0 || this.currentY() !== 0)) {
      this.positionChange.emit({ x: this.currentX(), y: this.currentY() });
    }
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

  // Keyboard navigation
  onKeyDown(event: KeyboardEvent, item: FloatingToolbarItem): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onItemClick(item);
    }
  }
}
