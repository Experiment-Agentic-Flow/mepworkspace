import { cloneDeep } from 'lodash';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, EquipmentPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { diff } from 'deep-object-diff';
import { filter, map, switchMap, take, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { es } from 'date-fns/locale';

@Component({
  selector: 'mep-estimate-closeout-rental-equipment',
  templateUrl: './estimate-closeout-rental-equipment.component.html',
  styleUrls: ['./estimate-closeout-rental-equipment.component.scss'],
  standalone: false
})
export class EstimateCloseoutRentalEquipmentComponent  {
  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;

  alive = true;
  equipmentState: EquipmentPayloadModel;
  updatedEquipmentPayload: EquipmentPayloadModel;
  estimateId: string;

  //aptrinsic required fields
  index: number;
  key: string;
  value: number;

    constructor(
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesApi: EstimatesApi
  ) {
    this.currencySymbol$ = this.currency$.pipe(
    take(1),
    map((data) => getCurrencySymbol(data.toString(), 'narrow'))
  );
  
  this.estimatesApi.selectedEstimate$
      .pipe(
        takeUntilDestroyed(),
        filter(estimate => !!estimate && !!estimate.id),
        switchMap(estimate => {
          this.estimateId = estimate.id;
       
          // Dispatch loadEquipment and wait for the equipmentLoaded action
          this.closeoutFacade.loadEquipment();
         return combineLatest([
            this.closeoutFacade.equipment$,
            this.closeoutFacade.loadedEquipment$
          ]).pipe(
            filter(([equipment, loaded]) =>
              loaded === true &&!!equipment && equipment.estimateId === estimate.id
            ),
            take(1)
          );
        })
      )
      .subscribe(([rentalEquipment]) => {
        this.updatedEquipmentPayload = cloneDeep(rentalEquipment);
        this.equipmentState = rentalEquipment;
      });
  }



  onSaveEquipment(e: EquipmentPayloadModel) {
    this.handleEquipmentChange(e);
    this.closeoutFacade.saveEquipmentUsingLineItemData(e, this.estimateId);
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

 
}
