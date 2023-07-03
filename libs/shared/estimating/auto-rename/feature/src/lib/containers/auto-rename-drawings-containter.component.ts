import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';

import {
  AutoRenameDrawingsContainerFacade,
} from '@hcworkspace/shared/estimating/auto-rename/data-access';

@Component({
  selector: 'mep-auto-rename-drawings-container',
  templateUrl: './auto-rename-drawings-container.component.html',
  styleUrls: ['./auto-rename-drawings-container.component.scss'],
  providers: [AutoRenameDrawingsContainerFacade]
})
export class AutoRenameDrawingsContainerComponent implements OnInit, OnDestroy {
  isDrawingsSelectionPopupOpen$: Observable<boolean>;

  constructor(
    private autoRenameDrawingsContainerFacade: AutoRenameDrawingsContainerFacade,
  ) {}

  ngOnInit(): void {
    this.isDrawingsSelectionPopupOpen$ = this.autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$;
  }

  ngOnDestroy(): void {
      this.autoRenameDrawingsContainerFacade.destroyed();
  }
}
