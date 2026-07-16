import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { AssemblyViewerOverlayStateService } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-viewer-shortcuts-overlay',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent],
  templateUrl: './viewer-shortcuts-overlay.component.html',
  styleUrl: './viewer-shortcuts-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewerShortcutsOverlayComponent implements OnDestroy {
  private readonly overlayState = inject(AssemblyViewerOverlayStateService);
  private readonly elementRef = inject(ElementRef);

  readonly isCompact = input<boolean>(false);
  readonly showAutoSelectionShortcuts = input<boolean>(true);
  /**
   * Connected-element shortcuts (Tab grow, Shift+Click path) are dormant until
   * the host-owned connectivity redesign (FAB-563 decision D8); hidden by
   * default so the panel only advertises working shortcuts.
   */
  readonly showConnectedSelectionShortcuts = input<boolean>(false);

  readonly isOpen = signal(false);
  readonly modifierKey = computed(() =>
    navigator.platform?.toUpperCase().includes('MAC') ? '\u2318' : 'Ctrl'
  );

  readonly bboxDimensionLabel = computed(() => {
    const box = this.overlayState.previewBoundingBox();
    if (!box) return null;
    const dx = Math.abs(box.max.x - box.min.x).toFixed(2);
    const dy = Math.abs(box.max.y - box.min.y).toFixed(2);
    const dz = Math.abs(box.max.z - box.min.z).toFixed(2);
    return `${dx} × ${dy} × ${dz} m`;
  });

  private readonly onPointerDown = (ev: Event) => {
    if (!this.isOpen()) return;
    if ('isTrusted' in ev && ev.isTrusted === false) return;
    for (const node of ev.composedPath()) {
      if (node === this.elementRef.nativeElement) return;
    }
    this.isOpen.set(false);
  };

  private readonly onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' && this.isOpen()) {
      this.isOpen.set(false);
    }
  };

  constructor() {
    document.addEventListener('pointerdown', this.onPointerDown, true);
    document.addEventListener('keydown', this.onKeyDown);
  }

  ngOnDestroy(): void {
    document.removeEventListener('pointerdown', this.onPointerDown, true);
    document.removeEventListener('keydown', this.onKeyDown);
  }

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
