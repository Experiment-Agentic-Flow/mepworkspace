import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import type { Material } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-material-overflow',
  standalone: true,
  templateUrl: './work-package-material-overflow.component.html',
  styleUrls: ['./work-package-material-overflow.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkPackageMaterialOverflowComponent {
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>('trigger');
  private readonly dropdownTpl = viewChild<TemplateRef<unknown>>('dropdownTpl');

  overflowMaterials = input.required<readonly Material[]>();
  compact = input(false);

  private overlayRef: OverlayRef | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  readonly overflowCount = computed(() => this.overflowMaterials().length);

  readonly overflowAriaLabel = computed(() => {
    const materials = this.overflowMaterials();
    if (!materials.length) {
      return '';
    }
    return `${materials.length} more materials: ${materials.join(', ')}`;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearHideTimer();
      this.disposeOverlay();
    });
  }

  onTriggerEnter(): void {
    this.clearHideTimer();
    this.openOverlay();
  }

  onTriggerLeave(): void {
    this.scheduleHide();
  }

  onOverlayEnter(): void {
    this.clearHideTimer();
  }

  onOverlayLeave(): void {
    this.scheduleHide();
  }

  private openOverlay(): void {
    if (this.overlayRef?.hasAttached()) {
      return;
    }

    const trigger = this.triggerRef()?.nativeElement;
    const tpl = this.dropdownTpl();
    if (!trigger || !tpl) {
      return;
    }

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(trigger)
      .withFlexibleDimensions(false)
      .withPush(true)
      .withViewportMargin(8)
      .withPositions([
        {
          originX: 'start',
          originY: 'bottom',
          overlayX: 'start',
          overlayY: 'top',
          offsetY: 4,
        },
        {
          originX: 'end',
          originY: 'bottom',
          overlayX: 'end',
          overlayY: 'top',
          offsetY: 4,
        },
        {
          originX: 'start',
          originY: 'top',
          overlayX: 'start',
          overlayY: 'bottom',
          offsetY: -4,
        },
        {
          originX: 'end',
          originY: 'top',
          overlayX: 'end',
          overlayY: 'bottom',
          offsetY: -4,
        },
      ]);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      panelClass: 'fab-material-overflow-overlay',
    });

    this.overlayRef.attach(new TemplatePortal(tpl, this.vcr));
  }

  private closeOverlay(): void {
    if (this.overlayRef?.hasAttached()) {
      this.overlayRef.detach();
    }
  }

  private disposeOverlay(): void {
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  private scheduleHide(): void {
    this.clearHideTimer();
    this.hideTimer = setTimeout(() => this.closeOverlay(), 120);
  }

  private clearHideTimer(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }
}
