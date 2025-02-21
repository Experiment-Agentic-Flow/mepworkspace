import { cloneDeep } from 'lodash';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, GeneralExpensePayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { combineLatest } from 'rxjs';
import { diff } from 'deep-object-diff';
import { filter } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { map, take, takeWhile } from 'rxjs/operators';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { aptrinsicEvents } from '../../../aptrinsic/aptrinsic-events';

@Component({
  selector: 'mep-estimate-closeout-general-expenses',
  templateUrl: './estimate-closeout-general-expenses.component.html',
  styleUrls: ['./estimate-closeout-general-expenses.component.scss'],
  standalone: false
})
export class EstimateCloseoutGeneralExpensesComponent implements OnInit, OnDestroy {
  currency$ = this.stateService.currency$;
  currencySymbol$: Observable<string>;

  alive = true;
  expenseState: GeneralExpensePayloadModel;
  updatedGeneralExpensePayload: GeneralExpensePayloadModel;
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

  ngOnInit() {
    this.closeoutFacade.loadGeneralExpense();

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    combineLatest([this.closeoutFacade.generalExpense$, this.closeoutFacade.loadedGeneralExpense$])
      .pipe(
        takeWhile(() => this.alive),
        filter(([generalExpenses, loadedGeneralExpenses]) => loadedGeneralExpenses === true)
      )
      .subscribe(([generalExpenses, loadedGeneralExpenses]) => {
        this.updatedGeneralExpensePayload = cloneDeep(generalExpenses);
        this.expenseState = generalExpenses;
      });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
    });
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.handleExpenseChange(e);
    this.closeoutFacade.saveGeneralExpenseUsingLineItemData(e, this.estimateId);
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

  ngOnDestroy(): void {
    this.closeoutFacade.unloadGeneralExpense();
    this.alive = false;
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
