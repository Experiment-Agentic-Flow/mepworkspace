import { Component, OnDestroy, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
})
export class ViewOptionsComponent implements OnInit, OnDestroy {
  optionsIds = { viewOptions: 'view-options', saveAs: 'save-as', deleteView: 'delete-view' };
  disableSaveAs: boolean = true;
  disableMenuItem: boolean = true;
  menuItemsShown = false;
  private unsubscribe$ = new Subject();

  constructor(private stateService: StateService, private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {}

  ngOnInit(): void {
    this.quantityTakeoffManagerFacade.isGridEdited$
    .pipe(
      takeUntil(this.unsubscribe$),
    )
    .subscribe((isGridEdited) => {
      debugger;
      this.disableSaveAs = !isGridEdited;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
  
  onItemClick(event: any) {
    if (event.itemData.id === this.optionsIds.saveAs) {
      this.stateService.toggleCreateViewDialog(true);
    }
  }

  onSubmenuShown() {
    this.menuItemsShown = true;
  }

  onSubmenuHidden() {
    this.menuItemsShown = false;
  }
}
