import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxResizableModule } from 'devextreme-angular';

export type FabuiPanelPosition = 'top' | 'right' | 'bottom' | 'left';
export type FabuiPanelDock = 'viewport' | 'parent';

const RESIZE_HANDLES: Record<FabuiPanelPosition, 'right' | 'left' | 'bottom' | 'top'> = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

type ResizableSizeEvent = {
  width?: number;
  height?: number;
};

@Component({
  selector: 'fabui-panel',
  standalone: true,
  imports: [CommonModule, DxResizableModule],
  templateUrl: './panel.component.html',
  styleUrls: ['./panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiPanelComponent {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  private readonly containerVersion = signal(0);

  // Input signals
  readonly position = input<FabuiPanelPosition>('right');
  readonly open = input<boolean>(false);
  readonly dock = input<FabuiPanelDock>('viewport');
  readonly size = input<number>(300);
  readonly minSize = input<number>(150);
  readonly maxSize = input<number>(800);
  readonly overrideStyles = input<string>('');

  // Output signals
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly resized = output<{ size: number }>();
  readonly resizing = output<{ size: number }>();

  // Computed signals
  readonly isHorizontal = computed(() => {
    const pos = this.position();
    return pos === 'left' || pos === 'right';
  });

  readonly isVertical = computed(() => {
    const pos = this.position();
    return pos === 'top' || pos === 'bottom';
  });

  readonly resizableClass = computed(() => {
    const baseClass = `fabui-panel-resizable fabui-panel-resizable--${this.position()}`;
    const override = this.overrideStyles().trim();
    return override ? `${baseClass} ${override}` : baseClass;
  });

  readonly resizableHandle = computed(() => {
    const pos = this.position();
    return RESIZE_HANDLES[pos] ?? 'none';
  });

  readonly effectiveMinSize = computed(() => {
    const min = this.minSize();
    return min > 0 ? min : 0;
  });

  readonly effectiveMaxSize = computed(() => {
    const max = this.maxSize();
    return max > 0 ? max : Infinity;
  });

  readonly boundedMaxSize = computed(() => {
    const max = Math.min(this.effectiveMaxSize(), this.maxContainerSize());
    // Do not promote above the container: container bound wins if container < minSize.
    return Number.isFinite(max) ? max : undefined;
  });

  readonly currentSize = computed(() => {
    const size = this.size();
    const min = this.effectiveMinSize();
    const bMax = this.boundedMaxSize();
    const effectiveMax = bMax !== undefined ? bMax : Infinity;
    const capped = Math.min(size, effectiveMax);
    // When container < minSize, don't push the size above the container.
    return Math.max(capped, Math.min(min, effectiveMax));
  });

  readonly resizableMinWidth = computed(() => (this.isHorizontal() ? this.effectiveMinSize() : 0));
  readonly resizableMaxWidth = computed(() => {
    if (!this.isHorizontal()) {
      return Math.max(0, this.crossAxisSize());
    }

    return this.boundedMaxSize() ?? this.maxContainerSize();
  });
  readonly resizableMinHeight = computed(() => (this.isHorizontal() ? 0 : this.effectiveMinSize()));
  readonly resizableMaxHeight = computed(() => {
    if (this.isHorizontal()) {
      return Math.max(0, this.crossAxisSize());
    }

    return this.boundedMaxSize() ?? this.maxContainerSize();
  });

  readonly maxContainerSize = computed(() => {
    this.containerVersion(); // re-evaluate on container / viewport resize
    return this.readContainerDimension(false);
  });

  readonly crossAxisSize = computed(() => {
    this.containerVersion(); // re-evaluate on container / viewport resize
    return this.readContainerDimension(true);
  });

  constructor() {
    // Emit only on open-state transitions — skip the initial render.
    let initialized = false;
    let prevOpen: boolean | undefined;

    effect(() => {
      const currentOpen = this.open();
      if (!initialized) {
        initialized = true;
        prevOpen = currentOpen;
        return;
      }
      if (currentOpen && !prevOpen) {
        this.opened.emit();
      } else if (!currentOpen && prevOpen) {
        this.closed.emit();
      }
      prevOpen = currentOpen;
    });

    // Reactive container-resize observation — set up after the first render.
    afterNextRender(() => {
      const bump = () => this.containerVersion.update((v) => v + 1);

      window.addEventListener('resize', bump);
      this.destroyRef.onDestroy(() => window.removeEventListener('resize', bump));

      if (typeof ResizeObserver !== 'undefined') {
        const parent = this.hostRef.nativeElement.parentElement;
        if (parent) {
          const ro = new ResizeObserver(bump);
          ro.observe(parent);
          this.destroyRef.onDestroy(() => ro.disconnect());
        }
      }
    });
  }

  private readContainerDimension(crossAxis: boolean): number {
    if (typeof document === 'undefined') {
      return crossAxis ? 0 : Infinity;
    }

    if (!this.isHorizontal() && !this.isVertical()) {
      return crossAxis ? 0 : Infinity;
    }

    const useWidth = crossAxis ? !this.isHorizontal() : this.isHorizontal();

    try {
      if (this.dock() === 'parent') {
        const parent = this.hostRef.nativeElement.parentElement;
        if (!parent) {
          return crossAxis ? 0 : Infinity;
        }

        const rect = parent.getBoundingClientRect();
        const measured = useWidth ? rect.width : rect.height;
        if (measured > 0) {
          return measured;
        }
      }

      const doc = document.documentElement;
      return useWidth ? doc.clientWidth : doc.clientHeight;
    } catch {
      return crossAxis ? 0 : Infinity;
    }
  }

  private emitSizeChange(
    event: ResizableSizeEvent | null | undefined,
    emit: (payload: { size: number }) => void
  ): void {
    if (!event) {
      return;
    }

    const nextSize = this.isHorizontal() ? event.width : event.height;
    if (typeof nextSize !== 'number' || !Number.isFinite(nextSize) || nextSize <= 0) {
      return;
    }

    const min = this.effectiveMinSize();
    const bMax = this.boundedMaxSize();
    const effectiveMax = bMax !== undefined ? bMax : nextSize;
    const capped = Math.min(nextSize, effectiveMax);
    emit({ size: Math.max(capped, Math.min(min, effectiveMax)) });
  }

  onResizeEnd(event: ResizableSizeEvent): void {
    this.emitSizeChange(event, (payload) => this.resized.emit(payload));
  }

  onResizing(event: ResizableSizeEvent): void {
    this.emitSizeChange(event, (payload) => this.resizing.emit(payload));
  }
}
