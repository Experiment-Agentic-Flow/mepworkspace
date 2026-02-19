import { Component, signal, output, input, computed, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { 
  ModusWcSidePanelComponent, 
  ModusWcFloatingToolbarComponent, 
  ModusWcStaticToolbarComponent,
  FloatingToolbarItem, 
  PanelMode, 
  MOBILE_BREAKPOINT, 
  PanelPosition, 
  SidePanelHeaderAction,
  StaticToolbarDockPosition
} from '@hcworkspace/fabui-design/shared/feature';
import { WorkPackageFilter } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackagesFilterPanelContentComponent } from './filter-panel-content/work-packages-filter-panel-content.component';

export type WorkPackagesToolbarView = 'filters' | 'settings';

/**
 * WorkPackagesToolbarPanelComponent - Docked panel with attached toolbar for the Work Packages page
 * Provides a sliding panel with toolbar buttons for Filter functionality
 */
@Component({
  selector: 'fabui-work-packages-toolbar-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcIconComponent,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    WorkPackagesFilterPanelContentComponent,
  ],
  template: `
    <!-- Mobile: Floating FAB toolbar (separate from panel) -->
    @if (isMobileViewport()) {
      <modus-wc-floating-toolbar
        class="mobile-fab-toolbar"
        [items]="toolbarItems()"
        [fabMode]="true"
        [fabPosition]="'bottom-right'"
        [fabOffset]="16"
        [variant]="'blue'"
        (itemClick)="onToolbarItemClick($event)">
      </modus-wc-floating-toolbar>
      
      <!-- Mobile: Side Panel (will auto-switch to sheet mode) -->
      @if (shouldShowPanel()) {
        <modus-wc-side-panel
          [mode]="mode()"
          [position]="position()"
          [isOpen]="isOpen"
          [title]="panelTitle()"
          [headerActions]="headerActions()"
          [resizable]="false"
          [draggable]="false"
          [collapsible]="false"
          [enableMobileSheet]="true"
          [sheetMaxHeightPercent]="0.85"
          [showSheetBackdrop]="false"
          [panelId]="'work-packages-toolbar-panel-mobile'"
          (panelClose)="onPanelClosed()"
          (resizeChanged)="onResizeChanged($event)">
          @if (activeView() === 'filters') {
            <fabui-work-packages-filter-panel-content
              [currentFilter]="currentFilter()"
              (filterChange)="filterChange.emit($event)"
              (closeRequested)="onCloseRequested()" />
          } @else if (activeView() === 'settings') {
            <div class="coming-soon-content">
              <div class="coming-soon-icon">
                <modus-wc-icon name="tune" decorative size="md"></modus-wc-icon>
              </div>
              <h3>Coming Soon</h3>
              <p>Work package settings and configuration options will be available in a future update.</p>
            </div>
          }
        </modus-wc-side-panel>
      }
    } @else {
      <!-- Desktop: Fixed toolbar + sliding panel -->
      <div class="fixed-toolbar-layout"
           [class]="'position-' + position()"
           [class.panel-open]="shouldShowPanel()">
        <div class="toolbar-wrapper">
          <modus-wc-static-toolbar
            [items]="toolbarItems()"
            [dockPosition]="toolbarDockPosition()"
            [compact]="true"
            [spacious]="true"
            [showLabels]="false"
            [variant]="'blue'"
            (itemClick)="onToolbarItemClick($event)">
          </modus-wc-static-toolbar>
        </div>

        <div class="panel-slider"
             [class.animations-enabled]="animationsEnabled() || isClosing()"
             [class.closing]="isClosing()"
             [class.fully-open]="panelFullyOpen()"
             [ngStyle]="panelSliderStyle()">
          <div class="panel-area" [style.width.px]="panelWidth()">
            @if (shouldShowPanel()) {
              <modus-wc-side-panel
                [mode]="mode()"
                [position]="position()"
                [isOpen]="isOpen"
                [title]="panelTitle()"
                [headerActions]="headerActions()"
                [resizable]="true"
                [draggable]="mode() === 'floating'"
                [collapsible]="false"
                [minWidth]="280"
                [maxWidth]="600"
                [defaultWidth]="340"
                [floatingOffsetX]="0"
                [floatingOffsetY]="0"
                [enableMobileSheet]="false"
                [panelId]="'work-packages-toolbar-panel'"
                (panelClose)="onPanelClosed()"
                (resizeChanged)="onResizeChanged($event)">
                @if (activeView() === 'filters') {
                  <fabui-work-packages-filter-panel-content
                    [currentFilter]="currentFilter()"
                    (filterChange)="filterChange.emit($event)"
                    (closeRequested)="onCloseRequested()" />
                } @else if (activeView() === 'settings') {
                  <div class="coming-soon-content">
                    <div class="coming-soon-icon">
                      <modus-wc-icon name="tune" decorative size="md"></modus-wc-icon>
                    </div>
                    <h3>Coming Soon</h3>
                    <p>Work package settings and configuration options will be available in a future update.</p>
                  </div>
                }
              </modus-wc-side-panel>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
      position: absolute;
      top: 0;
      bottom: 0;
      z-index: 1001;
      pointer-events: none;
      overflow: visible;
      width: fit-content;
    }
    
    :host(.position-left) { left: 0; right: auto; }
    :host(.position-right) { right: 0; left: auto; }

    .fixed-toolbar-layout {
      display: flex;
      height: 100%;
      pointer-events: none;
      position: relative;
      z-index: 1001;
    }
    .fixed-toolbar-layout.position-right { flex-direction: row-reverse; }
    .fixed-toolbar-layout.position-left { flex-direction: row; }

    .toolbar-wrapper {
      position: relative;
      height: 100%;
      flex-shrink: 0;
      z-index: 1002;
      pointer-events: auto;
      display: flex;
      align-items: stretch;
    }
    .position-right .toolbar-wrapper { box-shadow: -1px 0 4px rgba(0, 0, 0, 0.08); }
    .position-left .toolbar-wrapper { box-shadow: 1px 0 4px rgba(0, 0, 0, 0.08); }
    .panel-open .toolbar-wrapper { box-shadow: none; }

    .panel-slider {
      height: 100%;
      flex-shrink: 0;
      overflow: hidden;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
      display: flex;
    }
    .position-right .panel-slider { justify-content: flex-end; }
    .position-left .panel-slider { justify-content: flex-start; }
    /* Panel shadow handled by modus-wc-side-panel component */
    .panel-slider.animations-enabled {
      transition: width var(--fab-motion-duration-panel, 200ms) var(--fab-motion-ease-standard, ease-out);
    }
    .panel-slider.closing {
      transition: width var(--fab-motion-duration-panel, 200ms) var(--fab-motion-ease-exit, ease-in);
    }
    .panel-slider.fully-open { overflow: visible; }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
      min-width: inherit;
    }


    .panel-slider modus-wc-side-panel { position: relative !important; height: 100%; }
    .panel-slider ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important;
      z-index: 1001 !important;
      height: 100% !important;
    }
    
    :host ::ng-deep .modus-side-panel.mode-sheet {
      position: fixed !important;
      animation: slideInSheet 0.35s cubic-bezier(0.32, 0.72, 0, 1) both !important;
      &.closing { animation: slideOutSheet 0.25s cubic-bezier(0.32, 0.72, 0, 1) forwards !important; }
      &.sheet-dragging { animation: none !important; }
    }
    
    .coming-soon-content {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 3rem 2rem; text-align: center; height: 100%;
      .coming-soon-icon {
        width: 64px; height: 64px; border-radius: 50%;
        background: var(--modus-wc-color-primary-light, #dcedf9);
        display: flex; align-items: center; justify-content: center; margin-bottom: 1.5rem;
        .modus-icons { font-size: 32px; color: var(--modus-wc-color-primary, #0063a3); }
      }
      h3 { margin: 0 0 0.75rem 0; font-size: 1.25rem; font-weight: 600; color: var(--modus-wc-color-base-content, #252a2e); }
      p { margin: 0; font-size: 0.875rem; color: var(--modus-wc-color-base-content-secondary, #6a6e79); line-height: 1.5; max-width: 280px; }
    }
    
    .mobile-fab-toolbar { z-index: 1040; pointer-events: auto !important; }
    :host ::ng-deep .mobile-fab-toolbar .floating-toolbar { pointer-events: auto !important; }
    :host ::ng-deep .mobile-fab-toolbar .toolbar-item { pointer-events: auto !important; cursor: pointer; }
    :host ::ng-deep modus-wc-side-panel.mode-sheet { z-index: 1050; }
    
    @keyframes slideInSheet {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    @keyframes slideOutSheet {
      from { transform: translateY(0); opacity: 1; }
      to { transform: translateY(100%); opacity: 0; }
    }
  `],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  }
})
export class WorkPackagesToolbarPanelComponent implements AfterViewInit, OnDestroy {
  private readonly panelAnimationMs = 200;
  private readonly panelOpenBufferMs = 30;
  animationsEnabled = signal<boolean>(false);
  isMobileViewport = signal<boolean>(false);
  panelFullyOpen = signal<boolean>(false);
  private openAnimationTimer: ReturnType<typeof setTimeout> | null = null;
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;
  
  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
    this.initMobileDetection();
  }
  
  ngOnDestroy(): void {
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      this.mediaQuery = null;
      this.mediaQueryHandler = null;
    }
  }
  
  private initMobileDetection(): void {
    if (typeof window === 'undefined') {
      return;
    }
    
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.isMobileViewport.set(this.mediaQuery.matches);
    
    this.mediaQueryHandler = (e: MediaQueryListEvent) => {
      this.isMobileViewport.set(e.matches);
    };
    
    this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
  }
  
  // Inputs
  mode = input<PanelMode>('docked');
  position = input<PanelPosition>('right');
  currentFilter = input<WorkPackageFilter>({});
  activeFilterCount = input<number>(0);
  
  // State
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  activeView = signal<WorkPackagesToolbarView>('filters');
  panelWidth = signal<number>(340);
  
  // Computed
  panelSliderStyle = computed(() => {
    const width = this.isOpen() && !this.isClosing() ? this.panelWidth() : 0;
    return { width: width + 'px' };
  });

  toolbarDockPosition = computed<StaticToolbarDockPosition>(() => {
    return this.position() as StaticToolbarDockPosition;
  });
  
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });
  
  // Outputs
  opened = output<void>();
  closing = output<void>();
  closed = output<void>();
  filterChange = output<WorkPackageFilter>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters': return 'Filters';
      case 'settings': return 'Settings';
      default: return 'Panel';
    }
  });

  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'filters',
      icon: 'filter',
      label: 'Filters',
      tooltip: this.activeFilterCount() > 0 ? `${this.activeFilterCount()} filter(s) active` : 'Filters',
      active: this.isOpen() && this.activeView() === 'filters',
      badge: this.activeFilterCount() > 0 ? 1 : undefined
    },
    {
      id: 'settings',
      icon: 'tune',
      label: 'Settings',
      tooltip: 'Settings',
      active: this.isOpen() && this.activeView() === 'settings'
    }
  ]);

  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.close()
      }
    ];
  });

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    this.isOpen.set(true);
    this.opened.emit();
    // After open animation completes, allow overflow for resize handle
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); }
    this.openAnimationTimer = setTimeout(() => {
      this.panelFullyOpen.set(true);
      this.openAnimationTimer = null;
    }, this.panelAnimationMs + this.panelOpenBufferMs);
  }

  close(): void {
    // Re-enable clipping before starting close animation
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
    this.panelFullyOpen.set(false);

    if (this.isMobileViewport()) {
      this.closing.emit();
      this.isOpen.set(false);
      setTimeout(() => { this.closed.emit(); }, this.panelAnimationMs);
    } else {
      this.closing.emit();
      this.isClosing.set(true);
      setTimeout(() => {
        this.isOpen.set(false);
        this.isClosing.set(false);
        this.closed.emit();
      }, this.panelAnimationMs);
    }
  }

  onPanelClosed(): void {
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
    this.panelFullyOpen.set(false);

    this.closing.emit();
    this.isClosing.set(true);
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, this.panelAnimationMs);
  }

  onCloseRequested(): void {
    this.close();
  }

  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }

  onToolbarItemClick(item: FloatingToolbarItem): void {
    if (item.id === 'filters') {
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
    } else if (item.id === 'settings') {
      if (this.isOpen() && this.activeView() === 'settings') {
        this.close();
      } else {
        this.activeView.set('settings');
        this.open();
      }
    }
  }

  openFilters(): void {
    this.activeView.set('filters');
    this.open();
  }
}
