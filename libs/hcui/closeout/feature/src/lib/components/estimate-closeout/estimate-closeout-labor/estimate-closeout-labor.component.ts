import { map, take, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { diff } from 'deep-object-diff';
import { Observable } from 'rxjs';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/hcui/closeout/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { cloneDeep } from 'lodash';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';

@Component({
  selector: 'mep-estimate-closeout-labor',
  templateUrl: './estimate-closeout-labor.component.html',
  styleUrls: ['./estimate-closeout-labor.component.scss'],
  standalone: false
})
export class EstimateCloseoutLaborComponent implements OnInit, OnDestroy {
  currency$: Observable<string>;
  currencySymbol$: Observable<string>;
  laborState: LaborPayloadModel;
  key: string;
  value: number;
  index: number;
  alive = true;
  estimateId: string;

  constructor(
    private stateService: CloseoutStateService,
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesFacade: HcuiEstimatesFacade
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
      this.laborState = cloneDeep(labor);
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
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
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeBurden, {
            [aptrinsicEvents.TableType]: tableType,
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
            [aptrinsicEvents.AreBothPopulated]: bothPopulated,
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
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeFringe, {
            [aptrinsicEvents.TableType]: tableType,
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
            [aptrinsicEvents.AreBothPopulated]: bothPopulated,
          });
        }

        if (this.key === 'description') {
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeCalcLaborName, {
            [aptrinsicEvents.RowNum]: this.index,
            [aptrinsicEvents.NewName]: this.value,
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
    this.closeoutFacade.saveLaborUsingLineItemData(e, this.estimateId);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
