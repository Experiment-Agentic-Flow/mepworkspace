import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { DxSplitterModule } from 'devextreme-angular';
import { FabuiLayoutComponent } from '../../layout.component';
import { FabuiToolbarComponent } from '../../../toolbar/toolbar.component';
import type { ToolbarToolId } from '../../../toolbar/toolbar.component';

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

function resolveBreakpoint(size: number): Breakpoint {
  if (size <= 768) return 'sm';
  if (size <= 992) return 'md';
  if (size <= 1200) return 'lg';
  return 'xl';
}

/**
 * Layout template: panel-toolbar-layout
 *
 * A full-page layout with a resizable side panel and a responsive toolbar.
 * The panel is collapsible; the toolbar switches between vertical (desktop)
 * and horizontal-docked-bottom (mobile) orientations automatically.
 *
 * Content slots:
 *  - `[fabuiPageSplitContent]`  – main (always-visible) content area
 *  - `[fabuiPageSplitPanel]`    – collapsible side-panel content
 *
 * @example
 * ```html
 * <fabui-panel-toolbar-layout
 *   [tools]="toolbarTools()"
 *   [activeTool]="activeTool()"
 *   [(isPanelOpen)]="isPanelOpen"
 *   (toolSelected)="onToolSelected($event)">
 *   <div fabuiPageSplitContent> ... </div>
 *   <ng-container fabuiPageSplitPanel> ... </ng-container>
 * </fabui-panel-toolbar-layout>
 * ```
 */
@Component({
  selector: 'fabui-panel-toolbar-layout',
  standalone: true,
  imports: [DxSplitterModule, FabuiLayoutComponent, FabuiToolbarComponent],
  templateUrl: './panel-toolbar-layout.component.html',
  styleUrls: ['./panel-toolbar-layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiPanelToolbarLayoutComponent {
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  // --- Inputs ---
  readonly tools = input<readonly ToolbarToolId[]>([]);
  readonly activeTool = input<ToolbarToolId | null>(null);
  readonly toolBadges = input<Partial<Record<ToolbarToolId, number>>>({});
  readonly toolTooltips = input<Partial<Record<ToolbarToolId, string>>>({});

  /** Two-way bindable panel open state. Bind with `[(isPanelOpen)]="mySignal"`. */
  readonly isPanelOpen = model<boolean>(false);

  // --- Outputs ---
  readonly toolSelected = output<{ id: ToolbarToolId } | null>();

  // --- Host element size signal (element-relative, not viewport, zoneless-safe) ---
  private readonly hostSize = signal({ width: 0, height: 0 });

  constructor() {
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) this.hostSize.set({ width: rect.width, height: rect.height });
    });
    ro.observe(this.hostEl.nativeElement);
    this.destroyRef.onDestroy(() => ro.disconnect());
  }

  // --- Layout orientation ---
  readonly panelOrientation = computed<'horizontal' | 'vertical'>(() =>
    this.hostSize().width <= 768 ? 'vertical' : 'horizontal'
  );

  readonly toolbarOrientation = computed<'horizontal' | 'vertical'>(() =>
    this.hostSize().width <= 768 ? 'horizontal' : 'vertical'
  );

  // --- Panel sizing (responsive, only meaningful when isPanelOpen is true) ---
  private readonly activeBreakpoint = computed<Breakpoint>(() => {
    const { width, height } = this.hostSize();
    return this.panelOrientation() === 'vertical' ? resolveBreakpoint(height) : resolveBreakpoint(width);
  });

  readonly panelSize = computed<string>(() => {
    if (!this.isPanelOpen()) return '0%';
    const bp = this.activeBreakpoint();
    if (bp === 'sm') return '70%';
    if (bp === 'md') return '50%';
    if (bp === 'lg') return '40%';
    return '30%'; // xl
  });

  readonly panelMinSize = computed<string>(() => {
    const bp = this.activeBreakpoint();
    if (bp === 'sm') return '70%';
    if (bp === 'md') return '50%';
    if (bp === 'lg') return '40%';
    return '30%'; // xl
  });

  readonly panelMaxSize = computed<string>(() => {
    const bp = this.activeBreakpoint();
    if (bp === 'sm') return '90%';
    if (bp === 'md') return '80%';
    if (bp === 'lg') return '70%';
    return '60%'; // xl
  });

  onToolSelected(event: { id: ToolbarToolId } | null): void {
    this.toolSelected.emit(event);
  }
}
