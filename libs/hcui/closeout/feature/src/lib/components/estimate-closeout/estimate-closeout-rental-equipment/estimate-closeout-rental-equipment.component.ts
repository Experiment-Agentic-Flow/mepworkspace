import cloneDeep from 'lodash-es/cloneDeep';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { CloseoutFacade, EquipmentPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { diff } from 'deep-object-diff';
import { filter, map, take, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { watch } from 'rxjs-watcher';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';

@Component({
  selector: 'mep-estimate-closeout-rental-equipment',
  templateUrl: './estimate-closeout-rental-equipment.component.html',
  styleUrls: ['./estimate-closeout-rental-equipment.component.scss'],
})
export class EstimateCloseoutRentalEquipmentComponent implements OnInit, OnDestroy {
  currency$ = this.stateService.currency$;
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
    private stateService: CloseoutStateService,
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesFacade: HcuiEstimatesFacade
  ) {}

  ngOnInit(): void {
    this.closeoutFacade.loadEquipment();

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    combineLatest([this.closeoutFacade.equipment$, this.closeoutFacade.loadedEquipment$])
      .pipe(
        takeWhile(() => this.alive),
        watch('equipment', 900),
        filter(([rentalEquipment, loadedEquipment]) => loadedEquipment === true)
      )
      .subscribe(([rentalEquipment, loadedEquipment]) => {
        this.updatedEquipmentPayload = cloneDeep(rentalEquipment);
        this.equipmentState = rentalEquipment;
      });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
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

  ngOnDestroy(): void {
    this.closeoutFacade.unloadEquipment();
    this.alive = false;
  }
}
