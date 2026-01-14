import { Component, input, output, signal, computed, effect, ElementRef, ViewChild, AfterViewInit, Renderer2, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Custom Modus Modal Component
 * Replicates Modus 2.0 modal functionality with pure CSS and Angular
 * 
 * Usage:
 * ```html
 * <modus-wc-modal
 *   modal-id="my-modal"
 *   custom-class="my-custom-class"
 *   (close)="onClose()">
 *   <span slot="header">Modal Title</span>
 *   <div slot="content">Modal content</div>
 *   <div slot="footer">Footer content</div>
 * </modus-wc-modal>
 * ```
 */
@Component({
  selector: 'modus-wc-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModusWcModalComponent implements AfterViewInit {
  private renderer = inject(Renderer2);
  
  // Inputs matching Modus 2.0 API
  modalId = input<string>('');
  customClass = input<string>('');
  
  // Internal state
  isVisible = signal(false);
  private backdropElement: HTMLElement | null = null;
  
  // Output matching Modus 2.0 API
  close = output<CustomEvent>();
  
  @ViewChild('dialog', { static: true }) dialogElement!: ElementRef<HTMLDialogElement>;
  
  // Unique IDs for ARIA (public for template access)
  readonly headerId = `modus-modal-header-${Math.random().toString(36).substr(2, 9)}`;
  readonly contentId = `modus-modal-content-${Math.random().toString(36).substr(2, 9)}`;
  
  // Computed classes for styling
  modalClasses = computed(() => {
    const classes: string[] = ['modus-modal'];
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    return classes.join(' ');
  });
  
  ngAfterViewInit(): void {
    // Set modal ID if provided
    if (this.modalId()) {
      this.dialogElement.nativeElement.id = this.modalId();
    }
    
    // Listen for close events from the dialog element
    this.dialogElement.nativeElement.addEventListener('close', () => {
      this.handleClose();
    });
    
    // Listen for click outside (backdrop click)
    this.dialogElement.nativeElement.addEventListener('click', (event) => {
      if (event.target === this.dialogElement.nativeElement) {
        this.handleClose();
      }
    });
  }
  
  // Public API methods matching Modus 2.0
  showModal(): void {
    if (this.dialogElement?.nativeElement) {
      this.dialogElement.nativeElement.showModal();
      this.isVisible.set(true);
      this.createBackdrop();
      document.body.style.overflow = 'hidden';
    }
  }
  
  closeModal(): void {
    if (this.dialogElement?.nativeElement) {
      this.dialogElement.nativeElement.close();
      this.handleClose();
    }
  }
  
  private handleClose(): void {
    this.isVisible.set(false);
    this.removeBackdrop();
    document.body.style.overflow = '';
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('close', {
      bubbles: true,
      cancelable: true,
      detail: {}
    });
    
    this.close.emit(customEvent);
  }
  
  private createBackdrop(): void {
    if (this.backdropElement) return;
    
    this.backdropElement = this.renderer.createElement('div');
    this.renderer.addClass(this.backdropElement, 'modus-modal-backdrop');
    this.renderer.appendChild(document.body, this.backdropElement);
  }
  
  private removeBackdrop(): void {
    if (this.backdropElement) {
      this.renderer.removeChild(document.body, this.backdropElement);
      this.backdropElement = null;
    }
  }
  
  // Handle escape key
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isVisible()) {
      this.closeModal();
    }
  }
}
