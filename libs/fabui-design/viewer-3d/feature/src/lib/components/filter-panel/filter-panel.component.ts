import {
  ChangeDetectionStrategy,
  Component,
  signal,
  output,
  input,
  ViewChild,
  computed,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcSidePanelComponent,
  PanelMode,
  PanelPosition,
  SidePanelHeaderAction,
} from '@hcworkspace/fabui-design/shared/feature';
import { FilterPanelContentComponent, ViewerFilterState } from './filter-panel-content/filter-panel-content.component';

/**
 * FilterPanelComponent - Side panel for filters with checkboxes
 * Similar to ModelPanelComponent but for project filters
 * Supports docked mode on the left side
 * Includes an attached floating toolbar that slides with the panel
 */
@Component({
  selector: 'fabui-filter-panel',
  standalone: true,
  imports: [CommonModule, ModusWcSidePanelComponent, FilterPanelContentComponent],
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterPanelComponent implements AfterViewInit {
  @ViewChild(FilterPanelContentComponent) contentComponent?: FilterPanelContentComponent;

  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
  }

  // Inputs
  mode = input<PanelMode>('docked');
  position = input<PanelPosition>('left');
  panelId = input<string>('filter-panel');
  modelPanelWidth = input<number>(0); // Width of model panel when open (for positioning)

  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);

  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(374);

  // Computed transform based on panel state and width
  // When model panel is open, filter panel should be positioned to its right
  slideTransform = computed(() => {
    const modelPanelOffset = this.modelPanelWidth() > 0 ? this.modelPanelWidth() + 8 : 0;

    if (this.isOpen() && !this.isClosing()) {
      // When open, position to the right of model panel (if model panel is open)
      return `translateX(${modelPanelOffset}px)`;
    }
    // When closed, slide completely off-screen to the left
    return `translateX(-${this.panelWidth()}px)`;
  });

  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });

  // Output events
  opened = output<void>();
  closed = output<void>();
  filterChange = output<ViewerFilterState>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.close(),
      },
    ];
  });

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
   * Open the panel
   */
  open(): void {
    this.isOpen.set(true);
    this.opened.emit();
  }

  /**
   * Close the panel
   */
  close(): void {
    this.isClosing.set(true);

    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300);
  }

  /**
   * Handle panel closed event from SidePanel
   */
  onPanelClosed(): void {
    this.isClosing.set(true);

    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300);
  }

  /**
   * Handle close requested from content component
   */
  onCloseRequested(): void {
    this.close();
  }

  /**
   * Handle layout changed from SidePanel
   */
  onLayoutChanged(layout: PanelPosition): void {
    this.layoutChanged.emit(layout);
  }

  /**
   * Handle resize changed from SidePanel
   */
  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }
}
