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
  private prevTooltipText: string | null = null;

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
    this.prevTooltipText = null;
  }

  private showNoticationElement() {
    if (!this.hostElement) return;

    if (!this.notificationOption?.visible) {
      this.disposeTooltip();
      return;
    }

    const cellWrapper = this.renderer.createElement('div') as HTMLDivElement;
    cellWrapper.className = 'row no-gutters flex-nowrap';
    const cellText = this.renderer.createElement('div') as HTMLDivElement;
    cellText.className = 'col text-truncate';
    cellText.innerHTML = this.hostElement.innerText;
    cellWrapper.append(cellText);

    cellWrapper.classList.add(...this.notificationOption.notificationCssClass.split(' '));
    const iconWrapper = this.buildIconWrapper();

    if (this.notificationOption.iconPosition === 'left') {
      iconWrapper.classList.add('mr-2');
      cellWrapper.insertAdjacentElement('afterbegin', iconWrapper);
    } else {
      iconWrapper.classList.add('ml-2');
      cellWrapper.insertAdjacentElement('beforeend', iconWrapper);
    }

    this.hostElement.replaceChild(cellWrapper, this.hostElement.childNodes[0]);

    const tooltipText = this.notificationOption.tooltip;
    if (!tooltipText) {
      this.disposeTooltip();
      return;
    }

    this.manageTooltip(iconWrapper, tooltipText);
  }

  private buildIconWrapper(): HTMLDivElement {
    const iconWrapper = this.renderer.createElement('div') as HTMLDivElement;
    iconWrapper.className = 'col-auto';

    if (this.notificationOption.iconMode === 'image') {
      const iconElement = this.renderer.createElement('img');
      iconElement.setAttribute('src', `${this.notificationOption.iconImageUrl}`);
      iconWrapper.append(iconElement);
    } else {
      const iconElement = this.renderer.createElement('i');
      iconElement.className = this.notificationOption.iconCssClass;
      iconWrapper.append(iconElement);
    }

    return iconWrapper;
  }

  private manageTooltip(targetElement: HTMLElement, tooltipText: string) {
    const tooltipId = `mep-cell-notification-tooltip-target-${nextNotificationTooltipId++}`;
    targetElement.setAttribute('id', tooltipId);

    if (!this.tooltipInstance) {
      this.tooltipContainer = this.renderer.createElement('div') as HTMLDivElement;
      document.body.appendChild(this.tooltipContainer);
      this.tooltipInstance = new dxTooltip(this.tooltipContainer, {
        target: `#${tooltipId}`,
        showEvent: 'mouseenter',
        hideEvent: 'mouseleave',
        position: 'top',
        contentTemplate: (container: Element) => {
          container.textContent = tooltipText;
        },
      });
    } else {
      this.tooltipInstance.option('target', `#${tooltipId}`);
      if (this.prevTooltipText !== tooltipText) {
        this.tooltipInstance.option('contentTemplate', (container: Element) => {
          container.textContent = tooltipText;
        });
      }
    }
    this.prevTooltipText = tooltipText;
  }
}
