import { Component, EventEmitter, Output } from '@angular/core';
import {
  AutoRenameDrawingsContainerFacade,
} from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-auto-rename-drawings-container',
  templateUrl: './auto-rename-drawings-container.component.html',
  styleUrls: ['./auto-rename-drawings-container.component.scss'],
  providers: [AutoRenameDrawingsContainerFacade]
})
export class AutoRenameDrawingsContainerComponent {
  isDrawingsSelectionPopupOpen$: Observable<boolean>;

  constructor(
    private autoRenameDrawingsContainerFacade: AutoRenameDrawingsContainerFacade,
  ) {}

  ngOnInit() {
    this.isDrawingsSelectionPopupOpen$ = this.autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$;
  }
}
