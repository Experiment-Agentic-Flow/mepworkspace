import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-export-overlay-popup',
  templateUrl: './export-overlay-popup.component.html',
  styleUrls: ['./export-overlay-popup.component.scss'],
})
export class ExportOverlayPopupComponent implements OnInit {
  @Input() overlays: DrawingOverlay;
  @Input() isOpen: boolean;

  @Output() closeClicked = new EventEmitter();

  selectedOverlays: Set<string> = new Set([]);

  constructor() {}

  ngOnInit(): void {}

  onClickOverlay(overlay) {
    if (this.selectedOverlays.has(overlay.id)) {
      this.selectedOverlays.delete(overlay.id);
    } else {
      this.selectedOverlays.add(overlay.id);
    }
  }

  cancel() {
    this.closeClicked.emit();
  }
}
