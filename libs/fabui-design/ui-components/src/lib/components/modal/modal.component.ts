import { Component, input, output, signal, computed, effect, ElementRef, ViewChild, AfterViewInit, Renderer2, inject, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ModusWcIconComponent } from '../icon/icon.component';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-modal') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Modal Component
 * Replicates Modus 2.0 modal functionality with pure CSS and Angular
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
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
  imports: [CommonModule, NgTemplateOutlet, ModusWcIconComponent],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModusWcModalComponent implements AfterViewInit, OnInit, OnDestroy {
  private renderer = inject(Renderer2);
  private hostElementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  // Inputs matching Modus 2.0 API
  modalId = input<string>('');
  customClass = input<string>('');
  
  // Internal state
  isVisible = signal(false);
  private backdropElement: HTMLElement | null = null;
  
  // Output matching Modus 2.0 API
  close = output<CustomEvent>();
  
  @ViewChild('dialog', { static: false }) dialogElement?: ElementRef<HTMLDialogElement>;
  
  // Unique IDs for ARIA (public for template access)
  readonly headerId = `modus-modal-header-${Math.random().toString(36).substr(2, 9)}`;
  readonly contentId = `modus-modal-content-${Math.random().toString(36).substr(2, 9)}`;
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.hostElementRef.nativeElement;
      if (this.modalId()) {
        el.setAttribute('modal-id', this.modalId());
      }
      if (this.customClass()) {
        el.setAttribute('custom-class', this.customClass());
      }
    }
  });
  
  // Event listener for Modus 2.0 web component
  private webComponentEventHandler = (event: Event) => {
    this.isVisible.set(false);
    
    // Forward to Angular output
    const customEvent = new CustomEvent('close', {
      bubbles: true,
      cancelable: true,
      detail: {}
    });
    this.close.emit(customEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      this.hostElementRef.nativeElement.addEventListener('close', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.hostElementRef.nativeElement.removeEventListener('close', this.webComponentEventHandler);
    }
    this.removeBackdrop();
  }
  
  // Computed classes for styling
  modalClasses = computed(() => {
    const classes: string[] = ['modus-modal'];
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    return classes.join(' ');
  });
  
  ngAfterViewInit(): void {
    // Only setup for Modusy mode
    if (!this.isModus2Mode && this.dialogElement?.nativeElement) {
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
        if (event.target === this.dialogElement?.nativeElement) {
          this.handleClose();
        }
      });
    }
  }
  
  // Public API methods matching Modus 2.0
  showModal(): void {
    if (this.isModus2Mode) {
      // Call the web component's showModal method
      const el = this.hostElementRef.nativeElement;
      if (el.showModal) {
        el.showModal();
      }
      this.isVisible.set(true);
    } else if (this.dialogElement?.nativeElement) {
      this.dialogElement.nativeElement.showModal();
      this.isVisible.set(true);
      this.createBackdrop();
      document.body.style.overflow = 'hidden';
    }
  }
  
  closeModal(): void {
    if (this.isModus2Mode) {
      // Call the web component's closeModal method
      const el = this.hostElementRef.nativeElement;
      if (el.closeModal) {
        el.closeModal();
      } else if (el.close) {
        el.close();
      }
      this.isVisible.set(false);
    } else if (this.dialogElement?.nativeElement) {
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
