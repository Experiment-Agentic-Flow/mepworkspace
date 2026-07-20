import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { skip } from 'rxjs';

export type LayoutItemConfig = {
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: string;
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
};

export type LayoutSlot = 'header' | 'footer' | 'left' | 'right' | 'content';

/**
 * Shorthand identifiers for common flex layouts.
 *
 * - `header-content-footer`: single-column stack (direction: column).
 * - `left-content-right`: single-row panels (direction: row).
 * - `header-content-footer-right` / `header-left-content-right-footer`:
 *   Composite layouts that require **nested** `<fabui-layout>` elements.
 *   These shorthands set the outer container to `row`; a full header/footer
 *   spanning the width must be achieved with an inner column-direction layout.
 */
export type LayoutShorthand =
  | 'header-content-footer'
  | 'left-content-right'
  | 'header-content-footer-right'
  | 'header-left-content-right-footer';

export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

export type LayoutResponsiveConfig = {
  direction?: 'row' | 'column';
  layout?: LayoutShorthand;
  fill?: LayoutSlot;
  equal?: boolean;
  configs?: Partial<Record<LayoutSlot, LayoutItemConfig>>;
};

const DEFAULT_SLOT_CONFIG: Record<LayoutSlot, LayoutItemConfig> = {
  header: { flexGrow: 0, flexShrink: 0 },
  footer: { flexGrow: 0, flexShrink: 0 },
  left: { flexGrow: 0, flexShrink: 0 },
  right: { flexGrow: 0, flexShrink: 0 },
  content: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto' },
};

const BREAKPOINT_PRIORITY: Breakpoint[] = ['xl', 'lg', 'md', 'sm'];

const SHORTHAND_DIRECTION: Record<LayoutShorthand, 'row' | 'column'> = {
  'header-content-footer': 'column',
  'left-content-right': 'row',
  'header-content-footer-right': 'row',
  'header-left-content-right-footer': 'row',
};

export const BREAKPOINT_QUERIES: Record<Breakpoint, string> = {
  sm: '(max-width: 768px)',
  md: '(min-width: 769px) and (max-width: 992px)',
  lg: '(min-width: 993px) and (max-width: 1200px)',
  xl: '(min-width: 1201px)',
};

function toStyleRecord(config: LayoutItemConfig): Record<string, string> {
  const style: Record<string, string> = {};
  if (config.flexGrow !== undefined) style['flex-grow'] = String(config.flexGrow);
  if (config.flexShrink !== undefined) style['flex-shrink'] = String(config.flexShrink);
  if (config.flexBasis !== undefined) style['flex-basis'] = config.flexBasis;
  if (config.minWidth !== undefined) style['min-width'] = config.minWidth;
  if (config.maxWidth !== undefined) style['max-width'] = config.maxWidth;
  if (config.minHeight !== undefined) style['min-height'] = config.minHeight;
  if (config.maxHeight !== undefined) style['max-height'] = config.maxHeight;
  return style;
}

@Component({
  selector: 'fabui-layout',
  standalone: true,
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.flex-direction]': 'resolvedDirection()',
  },
})
export class FabuiLayoutComponent {
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  // --- Base inputs ---
  readonly direction = input<'row' | 'column'>('column');
  readonly layout = input<LayoutShorthand | undefined>(undefined);
  readonly fill = input<LayoutSlot | undefined>(undefined);
  readonly equal = input<boolean>(false);

  // --- Per-slot config inputs ---
  readonly headerConfig = input<LayoutItemConfig>({});
  readonly footerConfig = input<LayoutItemConfig>({});
  readonly leftConfig = input<LayoutItemConfig>({});
  readonly rightConfig = input<LayoutItemConfig>({});
  readonly contentConfig = input<LayoutItemConfig>({});

  // --- Responsive config ---
  readonly responsive = input<Partial<Record<Breakpoint, LayoutResponsiveConfig>>>({});

  // --- Output ---
  readonly layoutChange = output<void>();

  // --- Host element width signal (element-relative, not viewport, zoneless-safe) ---
  private readonly hostWidth = signal(0);

  constructor() {
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) this.hostWidth.set(rect.width);
    });
    ro.observe(this.hostEl.nativeElement);
    this.destroyRef.onDestroy(() => ro.disconnect());

    // Emit layoutChange whenever the active responsive config transitions,
    // skipping the initial synchronous emission on construction.
    toObservable(this.activeResponsiveConfig)
      .pipe(skip(1), takeUntilDestroyed())
      .subscribe(() => this.layoutChange.emit());
  }

  // --- Active breakpoint derived from host element width ---
  private readonly activeBreakpoint = computed<Breakpoint>(() => {
    const w = this.hostWidth();
    if (w <= 768) return 'sm';
    if (w <= 992) return 'md';
    if (w <= 1200) return 'lg';
    return 'xl';
  });

  // --- Active responsive config derived from current breakpoint ---
  private readonly activeResponsiveConfig = computed<LayoutResponsiveConfig | null>(() => {
    const responsiveConfig = this.responsive();
    if (Object.keys(responsiveConfig).length === 0) return null;
    return responsiveConfig[this.activeBreakpoint()] ?? null;
  });

  // --- Resolved direction (priority: responsive > shorthand > base input) ---
  readonly resolvedDirection = computed<'row' | 'column'>(() => {
    const responsive = this.activeResponsiveConfig();
    if (responsive?.direction) return responsive.direction;
    const activeShorthand = responsive?.layout ?? this.layout();
    if (activeShorthand) return SHORTHAND_DIRECTION[activeShorthand];
    return this.direction();
  });

  // --- Resolved per-slot flex styles ---
  readonly headerStyle = computed(() => this.resolveSlotStyle('header'));
  readonly footerStyle = computed(() => this.resolveSlotStyle('footer'));
  readonly leftStyle = computed(() => this.resolveSlotStyle('left'));
  readonly rightStyle = computed(() => this.resolveSlotStyle('right'));
  readonly contentStyle = computed(() => this.resolveSlotStyle('content'));

  private resolveSlotStyle(slot: LayoutSlot): Record<string, string> {
    const responsive = this.activeResponsiveConfig();
    const responsiveSlotConfig = responsive?.configs?.[slot];
    const explicitConfig = this.getSlotConfig(slot);

    // Priority: default → shorthand/fill/equal → explicit → responsive slot
    let resolved: LayoutItemConfig = { ...DEFAULT_SLOT_CONFIG[slot] };

    const activeFill = responsive?.fill ?? this.fill();
    const activeEqual = responsive?.equal ?? this.equal();

    if (activeEqual) {
      resolved = { ...resolved, flexGrow: 1, flexShrink: 1 };
    } else if (activeFill === slot) {
      resolved = { ...resolved, flexGrow: 1 };
    }

    if (Object.keys(explicitConfig).length > 0) {
      resolved = { ...resolved, ...explicitConfig };
    }

    if (responsiveSlotConfig && Object.keys(responsiveSlotConfig).length > 0) {
      resolved = { ...resolved, ...responsiveSlotConfig };
    }

    return toStyleRecord(resolved);
  }

  private getSlotConfig(slot: LayoutSlot): LayoutItemConfig {
    switch (slot) {
      case 'header':
        return this.headerConfig();
      case 'footer':
        return this.footerConfig();
      case 'left':
        return this.leftConfig();
      case 'right':
        return this.rightConfig();
      case 'content':
        return this.contentConfig();
    }
  }
}
