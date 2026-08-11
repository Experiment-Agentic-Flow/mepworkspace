import { cloneDeep } from 'lodash';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, GeneralExpensePayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { diff } from 'deep-object-diff';
import { map, take } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { getCurrencySymbol } from '@angular/common';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-estimate-closeout-general-expenses',
  templateUrl: './estimate-closeout-general-expenses.component.html',
  styleUrls: ['./estimate-closeout-general-expenses.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateCloseoutGeneralExpensesComponent implements OnInit, OnDestroy {
  private closeoutFacade = inject(CloseoutFacade);
  private aptrinsic = inject(AptrinsicService);
  private estimatesApi = inject(EstimatesApi);

  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;
  expenseState: GeneralExpensePayloadModel;
  updatedGeneralExpensePayload: GeneralExpensePayloadModel;
  selectedEstimateId = this.estimatesApi.selectedEstimateId();

  //aptrinsic required fields
  index: number;
  key: string;
  value: number;

  constructor() {
    this.closeoutFacade.generalExpense$.pipe(takeUntilDestroyed()).subscribe((generalExpenses) => {
      this.updatedGeneralExpensePayload = cloneDeep(generalExpenses);
      this.expenseState = generalExpenses;
    });
  }

  ngOnInit() {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => getCurrencySymbol(data.toString(), 'narrow'))
    );
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.handleExpenseChange(e);
    this.closeoutFacade.saveGeneralExpenseUsingLineItemData(e, this.selectedEstimateId);
  }

  handleExpenseChange(expense: GeneralExpensePayloadModel) {
    try {
      this.value = null;
      this.key = null;
      this.index = -1;
      // what's different
      const ekp = diff(this.expenseState, expense);
      this.iterate(ekp);

      if (this.key !== 'delete') {
        if (this.key === 'tax') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].tax === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeTax, {
            [aptrinsicEvents.Activity]: 'General Expenses',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }

        if (this.key === 'overhead') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeOverhead, {
            [aptrinsicEvents.Activity]: 'General Expenses',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }

        if (this.key === 'markup') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeMarkup, {
            [aptrinsicEvents.Activity]: 'General Expenses',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }
      }
    } catch (e) {
      console.error('handle expense failure ' + e);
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
    this.closeoutFacade.unloadGeneralExpense();
  }
}
