import { Directive, ElementRef, Input, OnChanges, Renderer2, SimpleChange, SimpleChanges } from '@angular/core';
import { createMEPCellNotification } from '../options/mep-cell-notification-options';

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
})
export class MEPCellNotificationDirective implements OnChanges {
  @Input() showNotification = true;
  @Input() notificationOption = createMEPCellNotification();

  private hostElement: HTMLElement;

  constructor(private elementRef: ElementRef, private renderer: Renderer2) {}

  ngOnInit() {
    this.hostElement = this.elementRef.nativeElement;
  }

  ngAfterViewInit() {
    this.showNoticationElement();
  }

  ngOnChanges() {
    this.showNoticationElement();
  }

  private showNoticationElement() {
    if (this.hostElement) {
      const row = this.renderer.createElement('div') as HTMLDivElement;
      row.className = 'row no-gutters flex-nowrap';
      const cellText = this.renderer.createElement('div') as HTMLDivElement;
      cellText.className = 'col text-truncate';
      cellText.innerHTML = this.hostElement.innerText;
      cellText.title = this.hostElement.innerText;
      row.append(cellText);

      if (this.showNotification && !!this.notificationOption) {
        row.classList.add(this.notificationOption.notificationCssClass);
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
      }

      this.hostElement.replaceChild(row, this.hostElement.childNodes[0]);
    }
  }
}
