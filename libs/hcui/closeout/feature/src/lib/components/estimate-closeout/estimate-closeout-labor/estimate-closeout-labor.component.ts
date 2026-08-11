import { map, take } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { diff } from 'deep-object-diff';
import { Observable } from 'rxjs';
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/hcui/closeout/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { cloneDeep } from 'lodash';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-estimate-closeout-labor',
  templateUrl: './estimate-closeout-labor.component.html',
  styleUrls: ['./estimate-closeout-labor.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateCloseoutLaborComponent implements OnInit {
  private closeoutFacade = inject(CloseoutFacade);
  private aptrinsic = inject(AptrinsicService);
  private estimatesApi = inject(EstimatesApi);

  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;
  laborState: LaborPayloadModel;
  key: string;
  value: number;
  index: number;
  selectedEstimateId = this.estimatesApi.selectedEstimateId();

  constructor() {
    this.closeoutFacade.labor$.pipe(takeUntilDestroyed()).subscribe((labor) => {
      this.laborState = cloneDeep(labor);
    });
  }

  ngOnInit(): void {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => getCurrencySymbol(data.toString(), 'narrow'))
    );
  }

  aptrinsicHandleLaborChange(labor: LaborPayloadModel): void {
    try {
      this.resetChangeTracking();
      const changes = diff(this.laborState, labor);
      this.iterate(changes);

      if (this.key === 'delete') {
        return;
      }

      const tableType = this.getTableType(labor.rateType);

      if (this.key === 'burden') {
        this.trackBurdenChange(labor, tableType);
      } else if (this.key === 'fringe') {
        this.trackFringeChange(labor, tableType);
      } else if (this.key === 'description') {
        this.trackDescriptionChange();
      }
    } catch (e) {
      console.error('handle labor failure ' + e);
    }
  }

  private resetChangeTracking(): void {
    this.value = null;
    this.key = null;
    this.index = -1;
  }

  private getTableType(rateType: LaborRateType): string {
    return rateType === LaborRateType.Crew ? 'Calculated' : 'Average';
  }

  private trackBurdenChange(labor: LaborPayloadModel, tableType: string): void {
    const isBlendedRateType = labor.rateType === LaborRateType.Blended;
    const changed = this.wasValueChanged(isBlendedRateType, 'burden');
    const bothPopulated = this.areBothFieldsPopulated(labor, isBlendedRateType);

    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeBurden, {
      [aptrinsicEvents.TableType]: tableType,
      [aptrinsicEvents.IsChange]: changed,
      [aptrinsicEvents.Value]: this.value,
      [aptrinsicEvents.AreBothPopulated]: bothPopulated,
    });
  }

  private trackFringeChange(labor: LaborPayloadModel, tableType: string): void {
    const isBlendedRateType = labor.rateType === LaborRateType.Blended;
    const changed = this.wasValueChanged(isBlendedRateType, 'fringe');
    const bothPopulated = this.areBothFieldsPopulated(labor, isBlendedRateType);

    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeFringe, {
      [aptrinsicEvents.TableType]: tableType,
      [aptrinsicEvents.IsChange]: changed,
      [aptrinsicEvents.Value]: this.value,
      [aptrinsicEvents.AreBothPopulated]: bothPopulated,
    });
  }

  private trackDescriptionChange(): void {
    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeCalcLaborName, {
      [aptrinsicEvents.RowNum]: this.index,
      [aptrinsicEvents.NewName]: this.value,
    });
  }

  private wasValueChanged(isBlendedRateType: boolean, fieldName: 'burden' | 'fringe'): boolean {
    if (isBlendedRateType) {
      return this.laborState.blended[fieldName] !== 0;
    }
    return this.laborState.crewItemList[this.index][fieldName] !== 0;
  }

  private areBothFieldsPopulated(labor: LaborPayloadModel, isBlendedRateType: boolean): boolean {
    if (isBlendedRateType) {
      return labor.blended.burden !== 0 && labor.blended.fringe !== 0;
    }
    return labor.crewItemList[this.index].burden !== 0 && labor.crewItemList[this.index].fringe !== 0;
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
    this.closeoutFacade.saveLaborUsingLineItemData(e, this.selectedEstimateId);
  }
}
