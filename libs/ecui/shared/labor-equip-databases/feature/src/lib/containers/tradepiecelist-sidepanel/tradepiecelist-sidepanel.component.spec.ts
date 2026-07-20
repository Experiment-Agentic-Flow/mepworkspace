import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { TradePieceListSidePanelComponent } from './tradepiecelist-sidepanel.component';
import { TradePieceListCheckBox } from './trade-piece-list-check-box';
import { CustomCheckBoxComponent, TextInputComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';

import { LabEqTradeDto, MockLabEqTradeDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TradePieceListCheckBoxChange } from './trade-piece-list-check-box-change';

describe('TradePieceListSidePanelComponent', () => {
  let component: TradePieceListSidePanelComponent;
  let fixture: ComponentFixture<TradePieceListSidePanelComponent>;
  let tradeDtos: ReturnType<typeof MockLabEqTradeDto.getMockTrades>;
  let tradeCheckboxes: TradePieceListCheckBox[];

  beforeEach(async () => {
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
          },
        }),
        CustomCheckBoxComponent,
        TextInputComponent,
        TradePieceListSidePanelComponent,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();

    tradeDtos = MockLabEqTradeDto.getMockTrades();
    tradeCheckboxes = tradeDtos.map((t) => new TradePieceListCheckBox(t));

    fixture = TestBed.createComponent(TradePieceListSidePanelComponent);
    component = fixture.componentInstance;
    component.tradePieceList = tradeCheckboxes;
    component.allChecked = false;
    component.allCheckBoxLabel = 'All';

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('checkBoxClicked', () => {
    it('should select all trades and emit when the select-all checkbox is clicked', () => {
      const carp = tradeDtos.find((t) => t.code == 'CARP');
      const carpCheckBox = tradeCheckboxes.find((t) => t.id == carp.id);

      const spy = jest.spyOn(component.checkBoxChanged, 'emit');

      component.checkBoxClicked(component.allCheckBoxId);

      expect(spy).toHaveBeenCalledWith(new TradePieceListCheckBoxChange(component.allCheckBoxId, true));
      expect(component.allChecked).toBe(true);
      expect(carpCheckBox.isChecked).toBe(true);
      expect(component.tradePieceList.every((t) => t.isChecked)).toBe(true);
      expect(component.isDisabled(carp.id)).toBe(true);
      expect(component.isDisabled(component.allCheckBoxId)).toBe(false);
    });

    it('should keep all trades selected when a trade is clicked after select-all', () => {
      component.setIncludeSelectAllOption = { id: 'alltrades', code: undefined, isChecked: true, name: 'alltrades' };
      const trades = MockLabEqTradeDto.getMockTrades();
      component.tradePieceList = trades.map((trade) => new TradePieceListCheckBox(trade));

      const emitSpy = jest.spyOn(component.checkBoxChangedWithAllOption, 'emit');

      component.checkBoxClicked('alltrades');
      expect(component.tradePieceList[0].isChecked).toBe(true);
      expect(component.tradePieceList[1].isChecked).toBe(true);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(component.tradePieceList);

      component.checkBoxClicked(trades[3].id);
      expect(component.tradePieceList[0].isChecked).toBe(true);
      expect(component.tradePieceList[1].isChecked).toBe(true);
      expect(emitSpy).toHaveBeenCalledTimes(2);
    });

    it('should toggle a trade checkbox and emit when a trade is clicked', () => {
      const carp = tradeDtos.find((t) => t.code == 'CARP');
      const carpCheckBox = tradeCheckboxes.find((t) => t.id == carp.id);

      const spy = jest.spyOn(component.checkBoxChanged, 'emit');

      carpCheckBox.isChecked = false;
      component.checkBoxClicked(carp.id);

      expect(carpCheckBox.isChecked).toBe(true);
      expect(spy).toHaveBeenCalledWith(new TradePieceListCheckBoxChange(carp.id, true));

      const label = component.checkBoxLabel(carpCheckBox);
      expect(label).toBe('CARP - Carpenter');
    });
  });

  describe('onKeyUp', () => {
    it('should update search validation when Enter is pressed', () => {
      component.includeSearchFilter = true;
      const trade1 = new LabEqTradeDto();
      trade1.id = '1';
      trade1.code = 'code_1';
      trade1.name = 'trade_1';
      trade1.databaseId = '1';

      const tradePieceListCheckBox = new TradePieceListCheckBox(trade1);
      component.setTradePieceList = [tradePieceListCheckBox];

      component.searchTextLogic.value = 'trade-2';
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.searchTextLogic.errorCode).toBe('noMatchesFound');
      expect(component.tradePieceList.length).toBe(0);

      component.searchTextLogic.value = 'trade_1';
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.searchTextLogic.errorCode).toBe('');
      expect(component.tradePieceList.length).toBe(1);
      expect(component.tradePieceList[0].code).toBe('code_1');
    });

    it('should not filter trades when key other than Enter is pressed', () => {
      component.includeSearchFilter = true;
      component.setTradePieceList = tradeCheckboxes;
      const originalLength = component.tradePieceList.length;

      component.searchTextLogic.value = 'nomatch';
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      expect(component.tradePieceList.length).toBe(originalLength);
    });
  });
});
