import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnInit,
  Output, Renderer2,
  TemplateRef, ViewChild
} from '@angular/core';

import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-ui-slider-panel',
  templateUrl: './slider-panel.component.html',
  styleUrls: ['./slider-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SliderPanelComponent implements OnInit {
  @ContentChild('headerTitleTemplate') public headerTitleTemplate: TemplateRef<any>;
  @ContentChild('panelContent') public panelContent: TemplateRef<any>;
  @ContentChild('panelFooter') public panelFooter: TemplateRef<any>;

  private _isOpen: boolean;

  @Input('isOpen') set isOpen(value: boolean) {
    this._isOpen = value;
    if (this._isOpen) {
      this.open.emit(true);
    }
  }

  @Input('canTrapFocus') public canTrapFocus: boolean= false;
  @Input('direction') public slideDirection: string = 'right';
  @Input('width') public panelWidth: string = '300px';

  @Output() public open = new EventEmitter<boolean>();
  @Output() public close = new EventEmitter<boolean>();

  ngOnInit() {
  }

  get slideFromLeft(){
    return this.slideDirection === 'left';
  }

  get slideDirectionClassCss() {
    return this.slideFromLeft ?
        'side-panel-left' :
        'side-panel-right';
  }

  closePanel() {
    this.close.emit(true);
  }

  constructor(private translocoService: TranslocoService) {
  }
}
