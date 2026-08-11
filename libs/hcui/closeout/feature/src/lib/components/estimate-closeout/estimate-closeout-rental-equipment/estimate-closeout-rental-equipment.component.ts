import { cloneDeep } from 'lodash';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, EquipmentPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { diff } from 'deep-object-diff';
import { map, take } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-estimate-closeout-rental-equipment',
  templateUrl: './estimate-closeout-rental-equipment.component.html',
  styleUrls: ['./estimate-closeout-rental-equipment.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateCloseoutRentalEquipmentComponent implements OnInit, OnDestroy {
  private closeoutFacade = inject(CloseoutFacade);
  private aptrinsic = inject(AptrinsicService);
  private estimatesApi = inject(EstimatesApi);

  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;

  equipmentState: EquipmentPayloadModel;
  updatedEquipmentPayload: EquipmentPayloadModel;
  selectedEstimateId = this.estimatesApi.selectedEstimateId();

  //aptrinsic required fields
  index: number;
  key: string;
  value: number;
  constructor() {
    this.closeoutFacade.equipment$.pipe(takeUntilDestroyed()).subscribe((rentalEquipment) => {
      this.updatedEquipmentPayload = cloneDeep(rentalEquipment);
      this.equipmentState = rentalEquipment;
    });
  }

  ngOnInit(): void {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => getCurrencySymbol(data.toString(), 'narrow'))
    );
  }

  onSaveEquipment(e: EquipmentPayloadModel) {
    this.handleEquipmentChange(e);
    this.closeoutFacade.saveEquipmentUsingLineItemData(e, this.selectedEstimateId);
  }

  handleEquipmentChange(equipment: EquipmentPayloadModel) {
    try {
      this.value = null;
      this.key = null;
      this.index = -1;
      const ekp = diff(this.equipmentState, equipment);
      this.iterate(ekp);

      if (this.key !== 'delete') {
        if (this.key === 'tax') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].tax === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeTax, {
            [aptrinsicEvents.Activity]: 'Rental Equipment',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }

        if (this.key === 'overhead') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeOverhead, {
            [aptrinsicEvents.Activity]: 'Rental Equipment',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }

        if (this.key === 'markup') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeMarkup, {
            [aptrinsicEvents.Activity]: 'Rental Equipment',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }
      }
    } catch (e) {
      console.error('handle equipment failure ' + e);
    }
  }

  iterate(iterableObject) {
    if (iterableObject) {
      Object.keys(iterableObject).forEach((key) => {
        const parse = Number(key);

        if (!isNaN(parse)) {
          this.index = parse;
        }
        if (typeof iterableObject[key] === 'object') {
          this.iterate(iterableObject[key]);
        } else {
          this.key = key;
          this.value = iterableObject[key];
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.closeoutFacade.unloadEquipment();
  }
}
