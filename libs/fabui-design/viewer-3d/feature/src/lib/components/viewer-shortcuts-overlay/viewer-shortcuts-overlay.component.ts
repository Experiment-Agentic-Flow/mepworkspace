import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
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
export class ViewerShortcutsOverlayComponent {
  private readonly overlayState = inject(AssemblyViewerOverlayStateService);

  readonly isCompact = input<boolean>(false);
  readonly showAutoSelectionShortcuts = input<boolean>(true);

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

  constructor(private elementRef: ElementRef) {}

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && !this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
    }
  }
}
