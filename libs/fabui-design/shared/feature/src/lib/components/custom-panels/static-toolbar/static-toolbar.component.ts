import { ChangeDetectionStrategy, Component, input, output, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';
import {
  FloatingToolbarItem,
  StaticToolbarDockPosition,
  StaticToolbarAlignment,
  MOBILE_BREAKPOINT,
} from '../component-interfaces';

// Re-export types for convenience
export {
  FloatingToolbarItem,
  StaticToolbarDockPosition,
  StaticToolbarAlignment,
  MOBILE_BREAKPOINT,
} from '../component-interfaces';

/**
 * Static Toolbar Component
 *
 * A toolbar that fills the full length of its container edge,
 * docked to one of the four sides (left, right, top, bottom).
 *
 * Key differences from the floating toolbar:
 * - **Static positioning** — always attached to a container edge, never floating or draggable
 * - **Full-length** — stretches to fill the container's width (top/bottom) or height (left/right)
 * - **Responsive orientation** — automatically switches between vertical (left/right) and horizontal (top/bottom)
 * - **Items align to start** — buttons cluster at the start of the toolbar (top for left/right, left for top/bottom)
 *
 * Usage:
 * ```html
 * <fabui-static-toolbar
 *   [items]="toolbarItems"
 *   dockPosition="left"
 *   [compact]="true"
 *   variant="light-gray"
 *   (itemClick)="onToolbarItemClick($event)">
 * </fabui-static-toolbar>
 * ```
 */
@Component({
  selector: 'fabui-static-toolbar',
  standalone: true,
  imports: [CommonModule, ModusWcIcon, ModusWcTooltip],
  templateUrl: './static-toolbar.component.html',
  styleUrls: ['./static-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModusWcStaticToolbarComponent implements OnInit, OnDestroy {
  // Inputs
  /** Array of toolbar items to render */
  items = input<FloatingToolbarItem[]>([]);

  /** Which edge of the container the toolbar docks to */
  dockPosition = input<StaticToolbarDockPosition>('left');

  /** Where items are placed along the toolbar axis */
  alignment = input<StaticToolbarAlignment>('start');

  /** Use smaller buttons */
  compact = input<boolean>(false);

  /** Use more spacing between buttons and extra padding on the leading edge */
  spacious = input<boolean>(false);

  /** Show text labels alongside icons */
  showLabels = input<boolean>(false);

  /** Background color variant */
  variant = input<'white' | 'light-gray' | 'light-blue' | 'blue' | 'gray'>('white');

  /** Accessible label for the toolbar */
  ariaLabel = input<string>('Static toolbar');

  // Outputs
  /** Emitted when a toolbar item is clicked */
  itemClick = output<FloatingToolbarItem>();

  // Responsive state
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  /**
   * Resolved orientation based on dock position.
   * Left/right → vertical, top/bottom → horizontal.
   */
  resolvedOrientation = computed(() => {
    const pos = this.dockPosition();
    return pos === 'left' || pos === 'right' ? 'vertical' : 'horizontal';
  });

  /** CSS class list for the toolbar container */
  toolbarClasses = computed(() => {
    const classes: string[] = ['static-toolbar'];

    classes.push(`dock-${this.dockPosition()}`);
    classes.push(`orientation-${this.resolvedOrientation()}`);
    classes.push(`align-${this.alignment()}`);
    classes.push(`variant-${this.variant()}`);

    if (this.compact()) {
      classes.push('compact');
    }

    if (this.spacious()) {
      classes.push('spacious');
    }

    if (this.showLabels()) {
      classes.push('with-labels');
    }

    return classes.join(' ');
  });

  ngOnInit(): void {
    this.initMobileDetection();
  }

  ngOnDestroy(): void {
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
    }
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

    if (item.id === 'filters' && item.badge !== undefined && item.badge > 0) {
      classes.push('filter-has-active');
    }

    return classes.join(' ');
  }

  /** Keyboard navigation for toolbar items */
  onKeyDown(event: KeyboardEvent, item: FloatingToolbarItem): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onItemClick(item);
    }
  }

  private initMobileDetection(): void {
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.isMobileViewport.set(this.mediaQuery.matches);

    this.mediaQueryHandler = (e: MediaQueryListEvent) => {
      this.isMobileViewport.set(e.matches);
    };

    this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
  }
}
