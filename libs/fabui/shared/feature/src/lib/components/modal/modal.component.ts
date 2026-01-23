import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, PLATFORM_ID, Inject, ViewChild, TemplateRef, ViewContainerRef, OnDestroy, ApplicationRef, Injector } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DomPortalOutlet, TemplatePortal } from '@angular/cdk/portal';
import { PortalModule } from '@angular/cdk/portal';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'fabui-modal',
  standalone: true,
  imports: [CommonModule, PortalModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent implements OnChanges, OnDestroy {
  @Input() visible = false;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() width = '800px';
  @Input() maxWidth = '90vw';
  @Input() maxHeight = '90vh';
  @Input() closeOnBackdropClick = true;

  @Output() closed = new EventEmitter<void>();

  @ViewChild('modalTemplate') modalTemplate!: TemplateRef<any>;

  private portalOutlet?: DomPortalOutlet;
  private templatePortal?: TemplatePortal;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private viewContainerRef: ViewContainerRef,
    private appRef: ApplicationRef,
    private injector: Injector
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && isPlatformBrowser(this.platformId)) {
      if (this.visible) {
        this.attachModalToBody();
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
      } else {
        this.detachModalFromBody();
        // Restore body scroll when modal closes
        document.body.style.overflow = '';
      }
    }
  }

  ngOnDestroy(): void {
    this.detachModalFromBody();

    // Clean up portal outlet and remove container from DOM
    if (this.portalOutlet) {
      this.portalOutlet.dispose();
      const container = document.querySelector('.fabui-modal-container');
      if (container) {
        container.remove();
      }
    }

    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
  }

  private attachModalToBody(): void {
    if (!isPlatformBrowser(this.platformId) || !this.modalTemplate) {
      return;
    }

    // Create portal outlet attached to document.body
    if (!this.portalOutlet) {
      const modalContainer = document.createElement('div');
      modalContainer.classList.add('fabui-modal-container');
      document.body.appendChild(modalContainer);
      this.portalOutlet = new DomPortalOutlet(
        modalContainer,
        this.appRef,
        this.injector
      );
    }

    // Create template portal and attach it
    if (!this.templatePortal) {
      this.templatePortal = new TemplatePortal(
        this.modalTemplate,
        this.viewContainerRef
      );
    }

    if (!this.portalOutlet.hasAttached()) {
      this.portalOutlet.attach(this.templatePortal);
    }
  }

  private detachModalFromBody(): void {
    if (this.portalOutlet && this.portalOutlet.hasAttached()) {
      this.portalOutlet.detach();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && this.closeOnBackdropClick) {
      this.close();
    }
  }

  close(): void {
    this.closed.emit();
  }
}

