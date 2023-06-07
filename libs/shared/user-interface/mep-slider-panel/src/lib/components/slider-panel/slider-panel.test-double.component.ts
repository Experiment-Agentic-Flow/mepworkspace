import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template [ngTemplateOutlet]="additionalButtonTemplate"></ng-template>
    <ng-template [ngTemplateOutlet]="headerTitleTemplate"></ng-template>
    <ng-template [ngTemplateOutlet]="panelContent"></ng-template>
    <ng-template [ngTemplateOutlet]="panelFooter"></ng-template>
  </ng-container>`,
})
export class SliderPanelTestDoubleComponent {
  @ContentChild('additionalButtonTemplate') public additionalButtonTemplate: TemplateRef<any>;
  @ContentChild('headerTitleTemplate') public headerTitleTemplate: TemplateRef<any>;
  @ContentChild('panelContent') public panelContent: TemplateRef<any>;
  @ContentChild('panelFooter') public panelFooter: TemplateRef<any>;
  @Input() isOpen;
  @Input() isHeaderHidden;
  @Input() isFooterHidden;

  @Input() grayBackground: boolean = false;
  @Input() canTrapFocus: boolean = false;
  @Input() slideDirection: string = 'right';
  @Input() panelWidth: string = '300';
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showCloseBtn = true;
  @Input() closePanelTitle: string = null;

  @Input() showMepBusy = false;
  @Input() mepBusySize = 'small';
  @Input() mepBusyPosition = 'centre';

  @Output() open = new EventEmitter<boolean>();
  @Output() close = new EventEmitter<boolean>();
}
