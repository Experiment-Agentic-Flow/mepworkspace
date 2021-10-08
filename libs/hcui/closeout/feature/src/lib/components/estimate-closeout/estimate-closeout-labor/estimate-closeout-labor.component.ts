import { Component, OnDestroy, OnInit } from '@angular/core';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { Observable } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/hcui/closeout/data-access';
import * as _ from 'lodash';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { diff } from 'deep-object-diff';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-estimate-closeout-labor',
  templateUrl: './estimate-closeout-labor.component.html',
  styleUrls: ['./estimate-closeout-labor.component.scss'],
})
export class EstimateCloseoutLaborComponent implements OnInit, OnDestroy {
  currency$: Observable<string>;
  currencySymbol$: Observable<string>;
  laborState: LaborPayloadModel;
  key: string;
  value: number;
  index: number;
  alive = true;
  isV2Estimate: boolean;

  constructor(
    private stateService: CloseoutStateService,
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesFacade: EstimatesFacade
  ) {}

  ngOnInit(): void {
    this.currency$ = this.stateService.currency$;

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.closeoutFacade.labor$.pipe(takeWhile(() => this.alive)).subscribe((labor) => {
      this.laborState = _.cloneDeep(labor);
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  aptrinsicHandleLaborChange(labor: LaborPayloadModel) {
    try {
      this.value = null;
      this.key = null;
      this.index = -1;
      // what's different
      const ekp = diff(this.laborState, labor);
      this.iterate(ekp);

      let bothPopulated = false;
      let tableType = 'Average';
      if (labor.rateType === LaborRateType.Crew) {
        tableType = 'Calculated';
      }

      if (this.key !== 'delete') {
        if (this.key === 'burden') {
          let changed = true;
          if (labor.rateType === LaborRateType.Blended) {
            if (this.laborState.blended.burden === 0) {
              changed = false;
            }
            bothPopulated = labor.blended.burden !== 0 && labor.blended.fringe !== 0;
          } else {
            if (this.laborState.crewItemList[this.index].burden === 0) {
              changed = false;
            }
            bothPopulated = labor.crewItemList[this.index].burden !== 0 && labor.crewItemList[this.index].fringe !== 0;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeBurden, {
            [this.aptrinsic.TableType]: tableType,
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
            [this.aptrinsic.AreBothPopulated]: bothPopulated,
          });
        }

        if (this.key === 'fringe') {
          let changed = true;
          if (labor.rateType === LaborRateType.Blended) {
            if (this.laborState.blended.fringe === 0) {
              changed = false;
            }
            bothPopulated = labor.blended.burden !== 0 && labor.blended.fringe !== 0;
          } else {
            if (this.laborState.crewItemList[this.index].fringe === 0) {
              changed = false;
            }
            bothPopulated = labor.crewItemList[this.index].burden !== 0 && labor.crewItemList[this.index].fringe !== 0;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeFringe, {
            [this.aptrinsic.TableType]: tableType,
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
            [this.aptrinsic.AreBothPopulated]: bothPopulated,
          });
        }

        if (this.key === 'description') {
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeCalcLaborName, {
            [this.aptrinsic.RowNum]: this.index,
            [this.aptrinsic.NewName]: this.value,
          });
        }
      }
    } catch (e) {
      console.error('handle labor failure ' + e);
    }
  }

  iterate(obj) {
    if (obj) {
      Object.keys(obj).forEach((key) => {
        const parse = Number(key);

        if (!isNaN(parse)) {
          this.index = parse;
        }
        if (typeof obj[key] === 'object') {
          this.iterate(obj[key]);
        } else {
          this.key = key;
          this.value = obj[key];
        }
      });
    }
  }

  onSaveLabor(e: LaborPayloadModel) {
    this.aptrinsicHandleLaborChange(e);
    this.isV2Estimate ? this.closeoutFacade.saveLaborUsingLineItemData(e) : this.closeoutFacade.saveLabor(e);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
