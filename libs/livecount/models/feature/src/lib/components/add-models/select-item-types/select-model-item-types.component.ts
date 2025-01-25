import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { filter, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService } from '../../../add-model-dialog-services/add-model-dialog.service';

@Component({
  selector: 'mep-select-model-item-types',
  templateUrl: './select-model-item-types.component.html',
  styleUrls: ['./select-model-item-types.component.scss'],
})
export class SelectModelItemTypesComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter();
  description: string;
  itemTypes: ItemType[] = [];
  selectedItemTypes: ItemType[] = [];
  unsubscribe$ = new Subject<void>();
  private initialSetupDone = false;

  constructor(private translocoService: TranslocoService, private addModelDialogService: AddModelDialogService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.selectItemTypes.description`);
  }

  ngOnInit() {
    this.addModelDialogService.allItemTypes$.pipe(
      takeUntil(this.unsubscribe$)
    ).subscribe((itemTypes) => {
      this.itemTypes = itemTypes;
      if (!this.initialSetupDone) {
        this.addModelDialogService.setSelectedItemTypes(itemTypes);
        this.initialSetupDone = true;
      }
    });

    // Ensure that selectedItemTypes$ subscription happens after initial setup
    this.addModelDialogService.selectedItemTypes$.pipe(
      takeUntil(this.unsubscribe$),
      filter(() => this.initialSetupDone) // Only proceed if initial setup is done
    ).subscribe((selectedItemTypes) => {
      this.selectedItemTypes = selectedItemTypes;
    });
  }

  itemTypeSelectionChanged(itemType: ItemType, event) {
    if (event.target.checked && this.selectedItemTypes.findIndex(item => item.id == itemType.id) === -1) {
      this.selectedItemTypes.push(itemType);
    } else if (!event.target.checked) {
      this.selectedItemTypes = this.selectedItemTypes.filter((type) => type.id !== itemType.id);
    }
  }

  cancelSelectModelModal() {
    this.close.emit();
  }

  onContinueToSelectProperties() {
    this.addModelDialogService.setSelectedItemTypes(this.selectedItemTypes);
    this.continue.emit();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
