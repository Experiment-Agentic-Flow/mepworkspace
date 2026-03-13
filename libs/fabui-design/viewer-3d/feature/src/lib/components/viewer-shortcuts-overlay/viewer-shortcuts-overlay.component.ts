import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-viewer-shortcuts-overlay',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent],
  templateUrl: './viewer-shortcuts-overlay.component.html',
  styleUrl: './viewer-shortcuts-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewerShortcutsOverlayComponent {
  readonly isCompact = input<boolean>(false);

  readonly isOpen = signal(false);
  readonly modifierKey = computed(() =>
    navigator.platform?.toUpperCase().includes('MAC') ? '\u2318' : 'Ctrl'
  );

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
