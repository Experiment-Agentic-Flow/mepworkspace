import { Component, ContentChildren, forwardRef, QueryList, TemplateRef, Input, Output, EventEmitter } from "@angular/core";
import { SliderPanelComponent } from "./slider-panel.component";
@Component({
    selector: 'mep-slider-panel',
    template: ` <ng-container>
      <ng-template
        *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
        [ngTemplateOutlet]="contentTemplateRef"
      ></ng-template>
    </ng-container>`,
    providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelTestDoubleComponent) }],
  })
  export class SliderPanelTestDoubleComponent {
    @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
    @Input() isOpen
    @Input() isHeaderHidden
    @Input() isFooterHidden
  
    @Input() grayBackground: boolean = false;
    @Input() canTrapFocus: boolean= false;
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