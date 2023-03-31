import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-export-overlay-popup',
  templateUrl: './export-overlay-popup.component.html',
  styleUrls: ['./export-overlay-popup.component.scss'],
})
export class ExportOverlayPopupComponent implements OnInit {
  @Input() overlays: DrawingOverlay[];
  @Input() isOpen: boolean;

  @Output() closeClicked = new EventEmitter();
  @Output() exportOverlayClicked = new EventEmitter();

  selectedOverlays: Set<string> = new Set([]);

  constructor(private stateService: StateService) {}

  ngOnInit(): void {}

  onClickOverlay(overlay) {
    if (this.selectedOverlays.has(overlay.id)) {
      this.selectedOverlays.delete(overlay.id);
    } else {
      this.selectedOverlays.add(overlay.id);
    }
  }

  exportOverlay() {
    const selectedOverlay = this.overlays.find(o => o.id === [...this.selectedOverlays][0]);
    this.stateService.downloadDrawingOverlay(selectedOverlay);
  }

  cancel() {
    this.closeClicked.emit();
    this.selectedOverlays = new Set([]);
  }
}
