import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-canvas-banner',
  templateUrl: './canvas-banner.component.html',
  styleUrls: ['./canvas-banner.component.scss'],
})
export class CanvasBannerComponent implements OnInit {
  @Input() shown = false;
  @Input() bannerText;
  @Input() closeText;
  @Output() closeButtonClicked = new EventEmitter();

  constructor() {}

  ngOnInit() {
  }

  onCloseButtonClicked() {
    this.closeButtonClicked.emit();
  }

}
