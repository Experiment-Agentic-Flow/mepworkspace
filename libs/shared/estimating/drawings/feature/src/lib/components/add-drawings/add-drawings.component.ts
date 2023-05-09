import { Component, EventEmitter, Output } from '@angular/core';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-add-drawings',
  templateUrl: './add-drawings.component.html',
  styleUrls: ['./add-drawings.component.scss'],
})
export class AddDrawingsComponent {
  @Output() close = new EventEmitter();
  private readonly addFromFileTabId = 'addFromFileId';
  private readonly uploadTabId = 'uploadDrawingId';
  activeTabId = this.addFromFileTabId;
  selectedEstimateName: string;

  constructor(private stateService: StateService) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
    });
  }

  cancelAddDrawingsModal() {
    this.activeTabId = this.addFromFileTabId;
    this.close.emit();
  }

  onTabChange(event) {
    this.activeTabId = event.detail;
  }
}
