import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { getCurrencySymbol } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CloseoutFacade, EquipmentPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { diff } from 'deep-object-diff';
import { combineLatest, Observable } from 'rxjs';
import { watch } from 'rxjs-watcher';
import { filter, map, take, takeWhile } from 'rxjs/operators';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import * as _ from 'lodash';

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
  isV2Estimate: boolean;

  //aptrinsic required fields
  index: number;
  key: string;
  value: number;

  constructor(
    private stateService: CloseoutStateService,
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesFacade: EstimatesFacade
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
        this.updatedEquipmentPayload = _.cloneDeep(rentalEquipment);
        this.equipmentState = rentalEquipment;
      });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  onSaveEquipment(e: EquipmentPayloadModel) {
    this.handleEquipmentChange(e);
    this.isV2Estimate ? this.closeoutFacade.saveEquipmentUsingLineItemData(e) : this.closeoutFacade.saveEquipment(e);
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
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeTax, {
            [this.aptrinsic.Activity]: 'Rental Equipment',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
          });
        }

        if (this.key === 'overhead') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeOverhead, {
            [this.aptrinsic.Activity]: 'Rental Equipment',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
          });
        }

        if (this.key === 'markup') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeMarkup, {
            [this.aptrinsic.Activity]: 'Rental Equipment',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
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
