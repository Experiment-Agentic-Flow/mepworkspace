import { Component, Output, EventEmitter, LOCALE_ID, Inject, Input, ViewChild } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/shared/legacy/utils-common';
import { GeneralExpensePayloadModel, GeneralExpenseViewModel } from '@hcworkspace/hcui/closeout/data-access';
import { getBrowserCultureLang, TranslocoService } from '@ngneat/transloco';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss'],
  providers: [GridRowManagerService],
  standalone: false
})
export class GetabComponent {
  @ViewChild('generalExpenseGrid') dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Output() save: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();

  _payloadModel: GeneralExpensePayloadModel;
  @Input() set payloadModel(updatedPayload: GeneralExpensePayloadModel) {
    if (!this._payloadModel) {
      this._payloadModel = updatedPayload;
    } else {
      // We will end up with the inconsistent totals here if a second user is also making updates.
      // Need a strategy to handle concurrent updates.
      updatedPayload.generalExpenseList.forEach((latest) => {
        this.gridService.applyHotUpdate(latest.id, (current) => {
          current.adjustedTotal = latest.adjustedTotal;
          current.initialTotal = latest.initialTotal;
          return current;
        });
      });
    }
  }

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  generalExpense$ = this.closeoutFacade.generalExpense$;
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  languageCode;
  currentColumnWidths;
  getabColumnWidths = {
    en: {
      description: 200,
      quantity: 70,
      cost: 100,
      initialTotal: 100,
      tax: 100,
      overhead: 100,
      markup: 85,
      adjustedTotal: 100,
    },
    de: {
      description: 200,
      quantity: 70,
      cost: 100,
      initialTotal: 132,
      tax: 100,
      overhead: 122,
      markup: 94,
      adjustedTotal: 123,
    },
    fr: {
      description: 200,
      quantity: 70,
      cost: 100,
      initialTotal: 100,
      tax: 100,
      overhead: 122,
      markup: 101,
      adjustedTotal: 100,
    },
  };

  constructor(
    private closeoutFacade: CloseoutFacade,
    @Inject(LOCALE_ID) public locale: string,
    private stateService: CloseoutStateService,
    private gridService: GridRowManagerService<GeneralExpenseViewModel>,
    private translocoService: TranslocoService
  ) {
    // Multiple users editing the same list of items will keep overwiting each others changes as we only
    // publish our local snapsnot of state without updating from the server.
    this.gridService.rowAdded$.subscribe((addedItem) => {
      this.save.emit(this.generatePayload(addedItem));
    });
    this.gridService.rowUpdated$.subscribe((updatedItem) => {
      this.save.emit(this.generatePayload(updatedItem));
    });
    this.gridService.rowDeleted$.subscribe((deletedItem) => {
      deletedItem.delete = true;
      this.save.emit(this.generatePayload(deletedItem));
    });

    this.languageCode = this._getBrowserCultureLang();
    this.currentColumnWidths = this.determineColumnWidths();
  }

  private generatePayload(item: GeneralExpenseViewModel) {
    const targetIndex = this._payloadModel.generalExpenseList.findIndex((x) => x.id == item.id);

    if (targetIndex === -1) {
      this._payloadModel.generalExpenseList.push(item);
    } else {
      this._payloadModel.generalExpenseList[targetIndex] = item;
    }
    return this._payloadModel;
  }

  ngAfterViewInit() {
    const isUkLicenseFlag$ = this.stateService.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense));
    isUkLicenseFlag$.pipe(take(1)).subscribe((isUkFlag) => {
      if (isUkFlag) {
        this.dataGrid.instance.columnOption('tax', 'visible', false);
        this.dataGrid.instance.columnOption('overhead', 'visible', false);
      }
    });

    const config = new NewRowConfig<GeneralExpenseViewModel>();
    config.newRowPosition = 'top';
    config.newRowData = {
      generalExpense: null,
      quantity: 0,
      cost: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false,
    };
    const noDataText = this.translocoService.translate('closeout.grid.noData');
    this.gridService.initialize(this.dataGrid, config, this._payloadModel.generalExpenseList, noDataText);
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46 /* period/decimal sign */) {
      //allows for integer only value
      e.event.preventDefault();
    }
  }

  addExepnse() {
    this.gridService.addRow();
  }

  deleteGeneralExpense = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  };

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  };

  determineColumnWidths(): object {
    const language = this._getBrowserCultureLang().toLowerCase();
    let dashIndex = language.indexOf('-');

    let baseLang = dashIndex == -1 ? language : language.substr(0, dashIndex);
    let currentLangWidths = this.getabColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if (currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.getabColumnWidths.en; // english default
    }
    return currentLangWidths;
  }
}
