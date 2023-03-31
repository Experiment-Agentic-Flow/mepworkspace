import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, AfterViewChecked, SimpleChanges } from "@angular/core";
import { TranslocoService } from '@ngneat/transloco';
import { FocusHelper, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { KeyboardEventKey, TextInputLogic } from "@hcworkspace/ecui/ui-common";

export class TradePieceListCheckBox {
  id: string;
  code: string;
  name: string;
  isChecked: boolean; 

  constructor(trade: {id: string, code: string, name: string}, isChecked = false) {
    this.id = trade.id;
    this.code = trade.code;
    this.name = trade.name;
    this.isChecked = isChecked;
  }
}

export class TradePieceListCheckBoxChange {
  static allCheckBoxId = ""; // static for access outside this component

  id: string;
  isChecked: boolean; 

  constructor(id: string, isChecked: boolean) {
    this.id = id;
    this.isChecked = isChecked;
  }
}

@Component({
    // tslint:disable-next-line: component-selector
    selector: "tradepiecelist-sidepanel",
    templateUrl: "./tradepiecelist-sidepanel.component.html",
    styleUrls: ["./tradepiecelist-sidepanel.component.css"]
})
export class TradePieceListSidePanelComponent implements /*OnInit,*/ OnDestroy /*, AfterViewChecked*/ {
    allCheckBoxId = TradePieceListCheckBoxChange.allCheckBoxId; // non-static property for access inside this component's HTML

    tradePieceList: TradePieceListCheckBox[] =  [];
    allTradePieceList: TradePieceListCheckBox[] =  [];
    @Input('tradePieceList') set  setTradePieceList(trades: TradePieceListCheckBox[]) {
      this.tradePieceList = trades;
      this.allTradePieceList = this.tradePieceList;
    }

    @Input() labEqType: LabEqType;
    @Input() includeAllCheck: boolean = true;
    @Input() includeSearchFilter: boolean = false; // TODO: this needs to be implemented
    @Input() allChecked: boolean = false;
    @Input() isRateTable = false;
    @Output() checkBoxChanged = new EventEmitter<TradePieceListCheckBoxChange>();

    @Output() checkBoxChangedWithAllOption = new EventEmitter<TradePieceListCheckBox[]>();

  @Input("includeSelectAllOption") set setIncludeSelectAllOption(value: TradePieceListCheckBox) {
    if (value) {
      this.allTradesCheckbox = value;
      if (!this.tradePieceList.find(i => i.id == value.id) && this.tradePieceList.length) {
        let isTradeNotChecked = this.tradePieceList.find(trade => !trade.isChecked);
        this.tradePieceList.splice(0, 0, this.allTradesCheckbox);
        if(!isTradeNotChecked) {
          this.tradePieceList[0].isChecked = true;
        }
        this.allTradePieceList = this.tradePieceList;
      }
    }
  }

  allTradesCheckbox: TradePieceListCheckBox;

    private translationLanguageChanged: TranslationLanguageChanged;
    //private focusHelper = new FocusHelper();
    public allCheckBoxLabel: string = "All";
    searchTextLogic: TextInputLogic = new TextInputLogic();

    constructor(
        private readonly translation: TranslocoService) {
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    }

    //ngOnInit() {
    //}

    languageChanged() {
      this.allCheckBoxLabel = this.translate(this.labEqType == LabEqType.Equipment ? "allEquipment" : "allTrades");
    }

    ngOnDestroy() {
        this.translationLanguageChanged.destroy();
    }

    //ngAfterViewChecked() {
    //    this.focusHelper.setFocusOnPendingId();
    //}

    translate(key: string): string {
        return this.translation.translate("labEqRateTable." + key);
    }

    checkBoxLabel(trade: TradePieceListCheckBox): string {
      if(this.allTradesCheckbox && this.allTradesCheckbox.id == trade.id) {
        return trade.name;
      } else {
        return trade.code + " - " + trade.name;
      }
    }

  checkBoxClicked(id: string) {
    if (this.isDisabled(id))
      return;
    if (this.allTradesCheckbox) {
      let selectedTrades = this.tradePieceList.filter(trade => trade.isChecked == true)
      if (selectedTrades.includes(this.allTradesCheckbox) && id == this.allTradesCheckbox.id) {
        this.tradePieceList.forEach(t => t.isChecked = false);
      } else if (!selectedTrades.includes(this.allTradesCheckbox) && id == this.allTradesCheckbox.id) {
        this.tradePieceList.forEach(t => t.isChecked = true);
      } else if (selectedTrades.includes(this.allTradesCheckbox) && id !== this.allTradesCheckbox.id) {
        const selectAllOptionIndex = this.tradePieceList.indexOf(this.allTradesCheckbox);
        this.tradePieceList[selectAllOptionIndex].isChecked = false;
        let trade = this.tradePieceList.find(trade => trade.id == id);
        trade.isChecked = false;
      } else if (!selectedTrades.includes(this.allTradesCheckbox) && id !== this.allTradesCheckbox.id) {
        let trade = this.tradePieceList.find(trade => trade.id == id);
        trade.isChecked = !trade.isChecked;
        selectedTrades = this.tradePieceList.filter(trade => trade.isChecked == true);
        if (selectedTrades.length === this.tradePieceList.length - 1) {
          this.tradePieceList.forEach(t => t.isChecked = true);
        }
      }
      this.checkBoxChangedWithAllOption.emit(this.tradePieceList);
    } else {
      this.checkboxSelection(id);
    }
    this.allTradePieceList = this.tradePieceList;
    }

    checkboxSelection(id: string) {
      if (id == this.allCheckBoxId) {
        if ( ! this.allChecked)
          this.tradePieceList.forEach(t => t.isChecked = true);

        this.allChecked = ! this.allChecked;
        this.checkBoxChanged.emit(new TradePieceListCheckBoxChange(id, this.allChecked));
      } else {
        const trade = this.tradePieceList.firstOrDefault(t => t.id == id);
        if (trade) {
          trade.isChecked = ! trade.isChecked;
          this.checkBoxChanged.emit(new TradePieceListCheckBoxChange(id, trade.isChecked));
        }
      }
    }
  
    isChecked(id: string): boolean {
      let isChecked = false;
      if (id == this.allCheckBoxId)
        isChecked = this.allChecked;
      else {
        const trade = this.tradePieceList.firstOrDefault(t => t.id == id);
        if (trade)
          isChecked = trade.isChecked;
      }

      return isChecked;
    }

    isDisabled(id: string): boolean {
      let isDisabled = false;
      if (id == this.allCheckBoxId)
        isDisabled = false;
      else {
        isDisabled = this.allChecked;
      }

      return isDisabled;
    }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter) {
      this.onSearchTextChanged();
    }
  }

  onSearchTextChanged() {
    if(this.includeSearchFilter) {
      let searchText = this.searchTextLogic.value;
      if(searchText) {
        this.tradePieceList = this.allTradePieceList.filter(trade => trade.name.toLowerCase().includes(searchText.toLowerCase()) || trade.code.toLowerCase().includes(searchText.toLowerCase()));
        if(this.tradePieceList.length <= 0) {
          this.searchTextLogic.errorCode = 'noMatchesFound'
        }
      } else {
        this.tradePieceList = this.allTradePieceList;
      }

    }
  }

}
