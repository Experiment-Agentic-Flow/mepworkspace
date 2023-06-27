import { Component } from '@angular/core';
import { AutoRenameDrawingsSelectionFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';

@Component({
  selector: 'mep-auto-rename-drawings-selection',
  templateUrl: './auto-rename-drawings-selection.component.html',
  styleUrls: ['./auto-rename-drawings-selection.component.scss'],
  providers: [AutoRenameDrawingsSelectionFacade],
})
export class AutoRenameDrawingsSelectionComponent {
  constructor(private autoRenameDrawingsSelectionFacade: AutoRenameDrawingsSelectionFacade) {}

  onCancelButtonClicked() {
    this.autoRenameDrawingsSelectionFacade.cancelClicked();
  }
}
