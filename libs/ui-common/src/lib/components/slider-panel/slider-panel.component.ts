import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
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
  private _isFooterHidden: boolean = true;
  private _isHeaderHidden: boolean = true;

  @Input('isOpen') set isOpen(value: boolean) {
    this._isOpen = value;
    if (this._isOpen) {
      this.open.emit(true);
    }
  }
  get isOpen(): boolean {
    return this._isOpen
  }

  @Input('isHeaderHidden') set isHeaderHidden(value: boolean) {
    this._isHeaderHidden = value;
  }
  get isHeaderHidden(): boolean {
    return this._isHeaderHidden
  }

  @Input('isFooterHidden') set isFooterHidden(value: boolean) {
    this._isFooterHidden = value;
  }
  get isFooterHidden(): boolean {
    return this._isFooterHidden
  }

  @Input('canTrapFocus') public canTrapFocus: boolean= false;
  @Input('direction') public slideDirection: string = 'right';
  @Input('width') public panelWidth: string = '300px';
  @Input('showCloseBtn') public showCloseBtn = true;

  @Input() public showMepBusy = false;
  @Input() public mepBusySize: string = 'small';
  @Input() public mepBusyPosition: string = 'centre';

  @Output() public open = new EventEmitter<boolean>();
  @Output() public close = new EventEmitter<boolean>();

  ngOnInit() {
  }

  get slideDirectionClassCss() {
    switch (this.slideDirection) {
      case 'left':
        return 'side-panel side-panel-left';
      case 'right':
        return 'side-panel side-panel-right';
      case 'top':
        return 'vertical-panel vertical-panel-top';
      case 'bottom':
        return 'vertical-panel vertical-panel-bottom';
    }
  }

  closePanel() {
    this.close.emit(true);
  }

  constructor() {
  }
}
