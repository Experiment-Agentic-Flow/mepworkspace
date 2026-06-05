import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { DxSplitterModule } from 'devextreme-angular';
import { FabuiLayoutComponent } from '../../layout.component';
import { FabuiToolbarComponent } from '../../../toolbar/toolbar.component';
import type { ToolbarToolId } from '../../../toolbar/toolbar.component';

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

const HORIZONTAL_QUERIES: Record<Breakpoint, string> = {
  sm: '(max-width: 768px)',
  md: '(min-width: 769px) and (max-width: 992px)',
  lg: '(min-width: 993px) and (max-width: 1200px)',
  xl: '(min-width: 1201px)',
};

const VERTICAL_QUERIES: Record<Breakpoint, string> = {
  sm: '(max-height: 768px)',
  md: '(min-height: 769px) and (max-height: 992px)',
  lg: '(min-height: 993px) and (max-height: 1200px)',
  xl: '(min-height: 1201px)',
};

function resolveBreakpoint(
  breakpoints: Record<string, boolean>,
  queries: Record<Breakpoint, string>
): Breakpoint {
  if (breakpoints[queries.sm]) return 'sm';
  if (breakpoints[queries.md]) return 'md';
  if (breakpoints[queries.lg]) return 'lg';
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
  private readonly breakpointObserver = inject(BreakpointObserver);

  // --- Inputs ---
  readonly tools = input<readonly ToolbarToolId[]>([]);
  readonly activeTool = input<ToolbarToolId | null | undefined>(undefined);

  /** Two-way bindable panel open state. Bind with `[(isPanelOpen)]="mySignal"`. */
  readonly isPanelOpen = model<boolean>(false);

  // --- Outputs ---
  readonly toolSelected = output<{ id: ToolbarToolId }>();

  // --- Breakpoint signals ---
  private readonly isSmallHorizontal = toSignal(
    this.breakpointObserver
      .observe([HORIZONTAL_QUERIES.sm])
      .pipe(map((result) => result.matches)),
    { initialValue: false }
  );

  private readonly allBreakpoints = toSignal(
    this.breakpointObserver
      .observe([
        ...Object.values(HORIZONTAL_QUERIES),
        ...Object.values(VERTICAL_QUERIES),
      ])
      .pipe(
        map((result) => ({
          horizontal: resolveBreakpoint(result.breakpoints, HORIZONTAL_QUERIES),
          vertical: resolveBreakpoint(result.breakpoints, VERTICAL_QUERIES),
        }))
      ),
    { initialValue: { horizontal: 'xl' as Breakpoint, vertical: 'xl' as Breakpoint } }
  );

  // --- Layout orientation ---
  readonly panelOrientation = computed<'horizontal' | 'vertical'>(() =>
    this.isSmallHorizontal() ? 'vertical' : 'horizontal'
  );

  readonly toolbarOrientation = computed<'horizontal' | 'vertical'>(() =>
    this.isSmallHorizontal() ? 'horizontal' : 'vertical'
  );

  // --- Panel sizing (responsive, only meaningful when isPanelOpen is true) ---
  private readonly activeBreakpoint = computed<Breakpoint>(() => {
    const all = this.allBreakpoints();
    return this.panelOrientation() === 'vertical' ? all.vertical : all.horizontal;
  });

  readonly panelSize = computed<string>(() => {
    if (!this.isPanelOpen()) return '0%';
    const bp = this.activeBreakpoint();
    if (bp === 'sm') return '75%';
    if (bp === 'md') return '50%';
    return '25%'; // lg, xl
  });

  readonly panelMinSize = computed<string>(() => {
    const bp = this.activeBreakpoint();
    if (bp === 'sm') return '50%';
    if (bp === 'md') return '30%';
    return '20%'; // lg, xl
  });

  readonly panelMaxSize = computed<string>(() => {
    const bp = this.activeBreakpoint();
    if (bp === 'sm') return '90%';
    if (bp === 'md') return '75%';
    return '50%'; // lg, xl
  });

  onToolSelected(event: { id: ToolbarToolId }): void {
    this.toolSelected.emit(event);
  }
}
