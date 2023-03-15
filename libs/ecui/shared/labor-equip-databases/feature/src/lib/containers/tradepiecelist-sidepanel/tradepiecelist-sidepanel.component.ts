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

  constructor(trade: {id: string, code: string, name: string}, isChecked = true) {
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

    @Input() tradePieceList: TradePieceListCheckBox[] =  [];
    @Input() labEqType: LabEqType;
    @Input() includeAllCheck: boolean = true;
    @Input() includeSearchFilter: boolean = false; // TODO: this needs to be implemented
    @Input() allChecked: boolean = false;
    @Input() isRateTable = false;
    @Output() checkBoxChanged = new EventEmitter<TradePieceListCheckBoxChange>();
    @Output() searchTextChanged = new EventEmitter<string>();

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
      return trade.code + " - " + trade.name;
    }

    checkBoxClicked(id: string) {
      if (this.isDisabled(id))
        return;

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
    this.searchTextChanged.emit(this.searchTextLogic.value);
  }

}
