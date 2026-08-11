import {
  Component,
  ContentChild,
  EventEmitter,
  forwardRef,
  Input,
  Output,
  TemplateRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { SliderPanelComponent } from './slider-panel.component';
@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template [ngTemplateOutlet]="additionalButtonTemplate"></ng-template>
    <ng-template [ngTemplateOutlet]="headerTitleTemplate"></ng-template>
    <ng-template [ngTemplateOutlet]="panelContent"></ng-template>
    <ng-template [ngTemplateOutlet]="panelFooter"></ng-template>
  </ng-container>`,
  providers: [
    // This is provided for convenience so that unit tests that directly refer to or inject SliderPanelComponent
    // can do so and still get the double component instance; for example tests that use:
    // fixture.debugElement.query(By.directive(SliderPanelComponent)).injector.get(SliderPanelComponent);
    { provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelTestDoubleComponent) },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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
  @Input('direction') slideDirection: string = 'right';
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
