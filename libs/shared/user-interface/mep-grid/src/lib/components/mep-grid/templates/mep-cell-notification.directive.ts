import {
  Directive,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  Renderer2,
  SimpleChange,
  SimpleChanges,
} from '@angular/core';
import { createMEPCellNotification } from '../options/mep-cell-notification-options';
import dxTooltip from 'devextreme/ui/tooltip';

let nextNotificationTooltipId = 0;

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
  standalone: false,
})
export class MEPCellNotificationDirective implements OnChanges, OnDestroy {
  @Input() notificationOption = createMEPCellNotification();

  private hostElement: HTMLElement;
  private tooltipInstance: dxTooltip | null = null;
  private tooltipContainer: HTMLElement | null = null;
  private prevTooltip: string | null = null;

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    this.hostElement = this.elementRef.nativeElement;
  }

  ngAfterViewInit() {
    this.showNoticationElement();
  }

  ngOnChanges() {
    this.showNoticationElement();
  }

  ngOnDestroy() {
    this.disposeTooltip();
  }

  private disposeTooltip() {
    if (this.tooltipInstance) {
      this.tooltipInstance.dispose();
      this.tooltipInstance = null;
    }
    if (this.tooltipContainer) {
      this.tooltipContainer.remove();
      this.tooltipContainer = null;
    }
  }

  private showNoticationElement() {
    if (this.hostElement && this.notificationOption?.visible) {
      // Dispose tooltip if tooltip is removed or notification is hidden
      if (!this.notificationOption.tooltip && this.tooltipInstance) {
        this.disposeTooltip();
        this.prevTooltip = null;
      }

      const row = this.renderer.createElement('div') as HTMLDivElement;
      row.className = 'row no-gutters flex-nowrap';
      const cellText = this.renderer.createElement('div') as HTMLDivElement;
      cellText.className = 'col text-truncate';
      cellText.innerHTML = this.hostElement.innerText;
      row.append(cellText);

      row.classList.add(...this.notificationOption.notificationCssClass.split(' '));
      const noticationIcon = this.renderer.createElement('div') as HTMLDivElement;
      noticationIcon.className = 'col-auto';

      if (this.notificationOption.iconMode === 'image') {
        const iconElement = this.renderer.createElement('img');
        iconElement.setAttribute('src', `${this.notificationOption.iconImageUrl}`);
        noticationIcon.append(iconElement);
      } else {
        const iconElement = this.renderer.createElement('i');
        iconElement.className = this.notificationOption.iconCssClass;
        noticationIcon.append(iconElement);
      }

      if (this.notificationOption.iconPosition === 'left') {
        noticationIcon.classList.add('mr-2');
        row.insertAdjacentElement('afterbegin', noticationIcon);
      } else {
        noticationIcon.classList.add('ml-2');
        row.insertAdjacentElement('beforeend', noticationIcon);
      }

      this.hostElement.replaceChild(row, this.hostElement.childNodes[0]);

      if (this.notificationOption.tooltip) {
        const tooltipId = `mep-cell-notification-tooltip-target-${nextNotificationTooltipId++}`;
        noticationIcon.setAttribute('id', tooltipId);

        if (!this.tooltipInstance) {
          this.tooltipContainer = this.renderer.createElement('div') as HTMLDivElement;
          document.body.appendChild(this.tooltipContainer);
          this.tooltipInstance = new dxTooltip(this.tooltipContainer, {
            target: `#${tooltipId}`,
            showEvent: 'mouseenter',
            hideEvent: 'mouseleave',
            position: 'top',
            contentTemplate: (container: Element) => {
              container.textContent = this.notificationOption.tooltip;
            },
          });
        } else {
          this.tooltipInstance.option('target', `#${tooltipId}`);
          this.tooltipInstance.option('contentTemplate', (container: Element) => {
            container.textContent = this.notificationOption.tooltip;
          });
        }
        this.prevTooltip = this.notificationOption.tooltip;
      }
    }
  }
}
