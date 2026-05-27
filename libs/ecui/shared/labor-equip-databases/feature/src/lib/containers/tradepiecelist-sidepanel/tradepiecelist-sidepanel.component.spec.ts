import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";

import { TranslocoTestingModule } from "@jsverse/transloco";
import { TradePieceListSidePanelComponent } from "./tradepiecelist-sidepanel.component";
import { TradePieceListCheckBox } from "./trade-piece-list-check-box";
import { CustomCheckBoxComponent, TextInputComponent, UiCommonModule } from "@hcworkspace/ecui/ui-common";

import { LabEqTradeDto, MockLabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";

describe('TradePieceListSidePanelComponent', () => {
  let component: TradePieceListSidePanelComponent;
  let fixture: ComponentFixture<TradePieceListSidePanelComponent>;
  const tradeDtos = MockLabEqTradeDto.getMockTrades();
  const tradeCheckboxes = tradeDtos.map(t => {
    return {id: t.id, code: t.code, name: t.name, isChecked: false}
  });

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        HttpClientTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        CustomCheckBoxComponent, TextInputComponent,
        TradePieceListSidePanelComponent
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TradePieceListSidePanelComponent);

    component = fixture.componentInstance;
    component.tradePieceList = tradeCheckboxes;
    component.allChecked = false;
    component.allCheckBoxLabel = 'All';

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('checkBoxClicked', () => {
    it('should select all trades when the select-all checkbox is clicked', () => {
      const carp = tradeDtos.find(t => t.code == 'CARP');
      const carpCheckBox = tradeCheckboxes.find(t => t.id == carp.id);

      const spy = jest.spyOn(component.checkBoxChanged, 'emit');

      component.checkBoxClicked(component.allCheckBoxId);

      expect(spy).toHaveBeenCalled();

      expect(component.allChecked).toBe(true);
      expect(carpCheckBox.isChecked).toBe(true);
      expect(component.isDisabled(carp.id)).toBe(true);
      expect(component.isDisabled(component.allCheckBoxId)).toBe(false);
    });

    it('should keep all trades selected when a trade is clicked after select-all', () => {
      component.setIncludeSelectAllOption = {id: 'alltrades', code: undefined, isChecked: true, name: 'alltrades'};
      const trades = MockLabEqTradeDto.getMockTrades();
      component.tradePieceList = trades.map(trade => new TradePieceListCheckBox(trade));

      component.checkBoxClicked('alltrades');
      expect(component.tradePieceList[0].isChecked).toBe(true);
      expect(component.tradePieceList[1].isChecked).toBe(true);

      component.checkBoxClicked(trades[3].id);
      expect(component.tradePieceList[0].isChecked).toBe(true);
      expect(component.tradePieceList[1].isChecked).toBe(true);
    });

    it('should toggle a trade checkbox when a trade is clicked', () => {
      const carp = tradeDtos.find(t => t.code == 'CARP');
      const carpCheckBox = tradeCheckboxes.find(t => t.id == carp.id);

      carpCheckBox.isChecked = false;
      component.checkBoxClicked(carp.id);

      expect(carpCheckBox.isChecked).toBe(true);

      let label = component.checkBoxLabel(carpCheckBox);
      expect(label).toBe('CARP - Carpenter');
    });
  });

  describe('onKeyUp', () => {
    it('should update search validation when Enter is pressed', () => {
      component.includeSearchFilter = true;
      let trade1 = new LabEqTradeDto();
      trade1.id = '1';
      trade1.code = 'code_1';
      trade1.name = 'trade_1';
      trade1.databaseId = '1';

      let tradePieceListCheckBox = new TradePieceListCheckBox(trade1);
      component.setTradePieceList = [tradePieceListCheckBox];
      component.searchTextLogic.value = 'trade-2';
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.searchTextLogic.errorCode).toBe('noMatchesFound');

      component.searchTextLogic.value = 'trade_1';
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.searchTextLogic.errorCode).toBe('');
    });
  });
});
