import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { filter } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { getCurrencySymbol } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CloseoutFacade, GeneralExpensePayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { diff } from 'deep-object-diff';
import { Observable } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import * as _ from 'lodash';

@Component({
  selector: 'mep-estimate-closeout-general-expenses',
  templateUrl: './estimate-closeout-general-expenses.component.html',
  styleUrls: ['./estimate-closeout-general-expenses.component.scss'],
})
export class EstimateCloseoutGeneralExpensesComponent implements OnInit, OnDestroy {
  currency$ = this.stateService.currency$;
  currencySymbol$: Observable<string>;

  alive = true;
  expenseState: GeneralExpensePayloadModel;
  updatedGeneralExpensePayload: GeneralExpensePayloadModel;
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
        this.updatedGeneralExpensePayload = _.cloneDeep(generalExpenses);
        this.expenseState = generalExpenses;
      });

      this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
        if (selectedEstimate?.version === 2) {
          this.isV2Estimate = true;
        } else {
          this.isV2Estimate = false;
        }
      });
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.handleExpenseChange(e);
    this.isV2Estimate ? this.closeoutFacade.saveGeneralExpenseUsingLineItemData(e) : this.closeoutFacade.saveGeneralExpense(e);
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
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeTax, {
            [this.aptrinsic.Activity]: 'General Expenses',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
          });
        }

        if (this.key === 'overhead') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeOverhead, {
            [this.aptrinsic.Activity]: 'General Expenses',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
          });
        }

        if (this.key === 'markup') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeMarkup, {
            [this.aptrinsic.Activity]: 'General Expenses',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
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
