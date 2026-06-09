import {
  ChangeDetectionStrategy,
  Component,
  AfterViewInit,
  OnDestroy,
  signal,
  input,
  output,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcSidePanelComponent,
  PanelMode,
  PanelPosition,
  MOBILE_BREAKPOINT,
  SidePanelHeaderAction,
} from '@hcworkspace/fabui-design/shared/feature';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  WorkPackageCreatePanelContentComponent,
  CreateWorkPackageFormData,
  CreatedFor3DEvent,
} from './work-package-create-panel-content.component';

@Component({
  selector: 'fabui-wp-create-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    WorkPackageCreatePanelContentComponent,
  ],
  templateUrl: './work-package-create-panel.component.html',
  styleUrls: ['./work-package-create-panel.component.scss'],
  host: {
    '[class.inset-toolbar-strip]': 'rightInsetPx() > 0',
    '[class.inset-none]': 'rightInsetPx() === 0',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageCreatePanelComponent implements AfterViewInit, OnDestroy {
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
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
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

  panelMode = input<PanelMode>('docked');
  position = input<PanelPosition>('right');

  /** Pixels inset from viewport right — use filter toolbar strip width when present (48), else 0 when embedded */
  readonly rightInsetPx = input<number>(48);

  readonly projectId = input<string | undefined>();
  readonly trimbleConnectProjectId = input<string | undefined>();
  readonly modeForm = input<'create' | 'edit'>('create');
  readonly workPackage = input<WorkPackage | null>(null);

  readonly isOpen = signal<boolean>(false);
  readonly isClosing = signal<boolean>(false);
  readonly panelWidth = signal<number>(420);

  readonly shouldShowPanel = computed(() => this.isOpen() || this.isClosing());

  readonly panelSliderStyle = computed(() => {
    const width = this.isOpen() && !this.isClosing() ? this.panelWidth() : 0;
    return { width: width + 'px' };
  });

  readonly panelTitle = computed(() => (this.modeForm() === 'edit' ? 'Edit Work Package' : 'New Work Package'));

  readonly headerActions = computed<SidePanelHeaderAction[]>(() => []);

  readonly created = output<CreateWorkPackageFormData>();
  readonly createdFor3D = output<CreatedFor3DEvent>();
  readonly updated = output<{ id: string; data: CreateWorkPackageFormData }>();
  readonly cancelled = output<void>();
  /** Header close button or overlay dismiss — parent clears contextual state (edit target) without duplicating Cancel logic */
  readonly panelDismissed = output<void>();

  readonly opened = output<void>();
  readonly closing = output<void>();
  readonly closed = output<void>();
  readonly resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
    this.opened.emit();

    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
    }
    this.openAnimationTimer = setTimeout(() => {
      this.panelFullyOpen.set(true);
      this.openAnimationTimer = null;
    }, this.panelAnimationMs + this.panelOpenBufferMs);
  }

  close(): void {
    if (!this.isOpen() && !this.isClosing()) return;

    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    this.panelFullyOpen.set(false);

    if (this.isMobileViewport()) {
      this.closing.emit();
      this.isOpen.set(false);
      setTimeout(() => {
        this.closed.emit();
      }, this.panelAnimationMs);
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

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /** When the side panel emits `panelClose` (header X, programmatic), sync strip animation then notify parent */
  onPanelClosed(): void {
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    this.panelFullyOpen.set(false);

    this.panelDismissed.emit();

    if (this.isMobileViewport()) {
      this.closing.emit();
      this.isOpen.set(false);
      setTimeout(() => {
        this.closed.emit();
      }, this.panelAnimationMs);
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

  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }

  onContentCancelled(): void {
    this.cancelled.emit();
    this.close();
  }
}
