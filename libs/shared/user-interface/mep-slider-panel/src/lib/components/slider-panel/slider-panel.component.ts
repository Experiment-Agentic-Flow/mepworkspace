import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
  Renderer2,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnChanges,
} from '@angular/core';

@Component({
  selector: 'mep-slider-panel',
  templateUrl: './slider-panel.component.html',
  styleUrls: ['./slider-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelComponent implements AfterViewInit, OnChanges {
  @ViewChild('panel') public panel: ElementRef<any>;
  @ViewChild('additionalButton') public additionalButtonArea: ElementRef<any>;
  @ContentChild('additionalButtonTemplate') public additionalButtonTemplate: TemplateRef<any>;
  @ContentChild('headerTitleTemplate') public headerTitleTemplate: TemplateRef<any>;
  @ContentChild('panelContent') public panelContent: TemplateRef<any>;
  @ContentChild('panelFooter') public panelFooter: TemplateRef<any>;

  private _isOpen: boolean;
  private _isFooterHidden = true;
  private _isHeaderHidden = true;

  @Input('isOpen') set isOpen(value: boolean) {
    this._isOpen = value;
    if (this._isOpen) {
      this.open.emit(true);
    }
  }
  get isOpen(): boolean {
    return this._isOpen;
  }

  @Input('isHeaderHidden') set isHeaderHidden(value: boolean) {
    this._isHeaderHidden = value;
  }
  get isHeaderHidden(): boolean {
    return this._isHeaderHidden;
  }

  @Input('isFooterHidden') set isFooterHidden(value: boolean) {
    this._isFooterHidden = value;
  }
  get isFooterHidden(): boolean {
    return this._isFooterHidden;
  }

  @Input('grayBackground') public grayBackground = false;
  @Input('canTrapFocus') public canTrapFocus = false;
  @Input('direction') public slideDirection: string = 'right';
  @Input('panelWidth') public panelWidth: string = '300';
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  @Input('showCloseBtn') public showCloseBtn = true;
  @Input('closePanelTitle') public closePanelTitle: string = null;

  @Input() public showMepBusy = false;
  @Input() public mepBusySize = 'small';
  @Input() public mepBusyPosition = 'centre';

  @Output() public open = new EventEmitter<boolean>();
  @Output() public close = new EventEmitter<boolean>();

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

  get additionalButtonsSlideDirectionClassCss() {
    switch (this.slideDirection) {
      case 'left':
        return 'additional-button-area additional-button-area-left';
      case 'right':
        return 'additional-button-area additional-button-area-right';
    }
  }


  constructor(private render: Renderer2) {}

  ngOnChanges(changes) {
    if(changes.isOpen && !changes.isOpen.firstChange) {
      this.toggleOpenClass(changes.isOpen.currentValue);
    }
  }

  ngAfterViewInit() {
    this.toggleOpenClass(this.isOpen);
  }

  closePanel() {
    this.toggleOpenClass(false);
    this.close.emit(true);
  }

  private toggleOpenClass(isOpen: boolean) {
    if(isOpen) {
      this.render.addClass(this.panel.nativeElement, "open");
    }
    else {
      this.render.removeClass(this.panel.nativeElement, "open");
    }
  }
}
