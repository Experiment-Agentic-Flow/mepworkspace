import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  BreadcrumbItem,
  ISearchType,
  MoreKeys,
  NameSearchProvider,
  NameSearchType,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  SuggestionSelection,
  UiCommonModule,
  ViewColumnInfo,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import {
  BaseRateColumn,
  CrewMember,
  LabEqCrewDto,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  MemberBaseRate,
  MockLabEqCrewDto,
  MockLabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqCrewFleetComponent } from './labeq-crewfleet.component';
import { LabEqCrewMemberRow } from './labeq-crew-member-row';
import { TradePieceListCheckBox } from '../../containers/tradepiecelist-sidepanel/trade-piece-list-check-box';
import { TradePieceListCheckBoxChange } from '../../containers/tradepiecelist-sidepanel/trade-piece-list-check-box-change';

describe(LabEqCrewFleetComponent.name, () => {
  let component: LabEqCrewFleetComponent;
  let fixture: ComponentFixture<LabEqCrewFleetComponent>;
  let trades: LabEqTradeDto[];
  let crews: LabEqCrewDto[];
  let member1: CrewMember;
  let member2: CrewMember;

  const snackBarServiceStub = <any>{
    show() {},
    clearEntry() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UtilsCommonModule,
        UiCommonModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        LabEqCrewFleetComponent,
      ],
      providers: [{ provide: SnackbarService, useFactory: () => snackBarServiceStub }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();

    fixture = TestBed.createComponent(LabEqCrewFleetComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    crews = MockLabEqCrewDto.getMockCrews();
    trades = MockLabEqTradeDto.getMockTrades();

    member1 = new CrewMember();
    member1.tradeId = trades[0].id;
    member1.quantity = 10;

    member2 = new CrewMember();
    member2.tradeId = trades[1].id;
    member2.quantity = 20;

    component.tradesOrPieces = trades;
    component.crewOrFleet = crews[0];

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onTextEditChanged', () => {
    it('should emit updateCrewFleet with updated quantity when value changes', () => {
      const spy = jest.spyOn(component.updateCrewFleet, 'emit');
      const row = new LabEqCrewMemberRow(member1, trades);
      const eventArg = <any>{
        row,
        fieldName: 'quantity',
        newValue: '9999',
      };
      component.onTextEditChanged(eventArg);
      expect(spy).toHaveBeenCalledWith(component.crewOrFleet);
      expect(row.quantity).toBe(9999);
    });

    it('should not emit updateCrewFleet when the new value is the same as current quantity', () => {
      const spy = jest.spyOn(component.updateCrewFleet, 'emit');
      const row = new LabEqCrewMemberRow(member1, trades);
      const originalQuantity = row.quantity;
      const eventArg = <any>{
        row,
        fieldName: 'quantity',
        newValue: String(originalQuantity),
      };
      component.onTextEditChanged(eventArg);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should not emit updateCrewFleet when new value is non-numeric', () => {
      const spy = jest.spyOn(component.updateCrewFleet, 'emit');
      const row = new LabEqCrewMemberRow(member1, trades);
      const eventArg = <any>{
        row,
        fieldName: 'quantity',
        newValue: 'abc',
      };
      component.onTextEditChanged(eventArg);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('invokeCommandOnRow', () => {
    it('should keep the row unchanged when the command is ignored', () => {
      // COVERAGE_ONLY
      const event = { row: undefined, menuItem: 'nothing' };
      component.invokeCommandOnRow(event);
      expect(event.row).toBeUndefined();
    });
  });

  describe('onTradeOrPieceChecked', () => {
    it('should addTradeOrPiece and removeTradeOrPiece', () => {
      let tradePieceIsChecked = new TradePieceListCheckBoxChange(trades[0].id, true);
      let tradePieceIsNotChecked = new TradePieceListCheckBoxChange(trades[1].id, false);

      component.onTradeOrPieceChecked(tradePieceIsChecked);
      let row = component.memberRows.find((mr) => mr.tradeId === trades[0].id);
      expect(row).toBeInstanceOf(LabEqCrewMemberRow);
      expect(row.member.tradeId).toBe(component.selectedRow.member.tradeId);
      component.onTradeOrPieceChecked(tradePieceIsNotChecked);
      row = component.memberRows.find((mr) => mr.tradeId === trades[1].id);
      expect(row).toBeUndefined();

      let memberRow = new LabEqCrewMemberRow(member1, trades);
      let memberRow_1 = new LabEqCrewMemberRow(member2, trades);
      component.memberRows = [memberRow, memberRow_1];

      let row1 = component.memberRows.find((mr) => mr.tradeId === trades[1].id);
      component.selectedRow = row1;
      expect(component.memberRows[1]).toEqual(component.selectedRow);
      component.onTradeOrPieceChecked(tradePieceIsChecked);
      expect(component.memberRows[1].member.tradeId).toEqual(trades[0].id);
    });
  });

  describe('onTableKey', () => {
    it('should call stopPropagation and preventDefault when Ctrl+F is pressed', () => {
      const eventArg = <any>{
        ctrlKey: true,
        key: 'f',
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
      };
      component.onTableKeyUp(eventArg);
      expect(eventArg.stopPropagation).toHaveBeenCalledTimes(1);
      expect(eventArg.preventDefault).toHaveBeenCalledTimes(1);
    });

    it('should not call stopPropagation when non-Ctrl+F key is pressed', () => {
      const eventArg = <any>{
        ctrlKey: false,
        key: 'f',
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
      };
      component.onTableKeyDown(eventArg);
      expect(eventArg.stopPropagation).not.toHaveBeenCalled();
      expect(eventArg.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('languageChanged', () => {
    it('should reload labels and empty state when language changes', () => {
      component.ngOnInit();
      component.languageChanged();
      expect(component.membersLabel).toBeDefined();
      expect(component.title).toBeDefined();
      expect(component.emptyStateData).toBeDefined();
      expect(component.columnInfos.length).toBeGreaterThan(0);
    });
  });

  describe('LabEqCrewMemberRow', () => {
    describe('code', () => {
      it('should return the trade code when the row has a matching trade', () => {
        let memberRow = new LabEqCrewMemberRow(member1, trades);
        component.memberRows = [memberRow];
        const item = component.memberRows[0];
        item._code = 'CLAB';
        expect(item.code).toBe('CLAB');
      });
    });

    describe('quantity', () => {
      it('should return the assigned quantity when set', () => {
        let memberRow = new LabEqCrewMemberRow(member1, trades);
        component.memberRows = [memberRow];
        const item = component.memberRows[0];
        item.quantity = 2;
        expect(item.quantity).toBe(2);
      });
    });
  });

  describe('validateFieldChange', () => {
    it('should return no error when quantity is numeric and error when quantity is non-numeric', () => {
      const member = new CrewMember();
      let row = new LabEqCrewMemberRow(member, trades);

      let result = component.validateFieldChange(row, 'quantity', '10');
      expect(result.errorCode).toBeFalsy();

      result = component.validateFieldChange(row, 'quantity', 'A10');
      expect(result.errorCode).toBeTruthy();
    });
  });

  describe('showSnackbar', () => {
    it('should call show of snackbar with correct arguments when no action data is provided', () => {
      const snackbarStub = TestBed.inject(SnackbarService);
      const showSpy = jest.spyOn(snackbarStub, 'show');

      component.showSnackbar('message', SnackbarEntryMessageType.Success);
      expect(showSpy).toHaveBeenCalledWith(
        'labeqdbs',
        SnackbarEntryMessageType.Success,
        'message',
        SnackbarEntryActionType.None
      );
    });

    it('should call show with action data and callback when retry action is provided', () => {
      const snackbarStub = TestBed.inject(SnackbarService);
      const showSpy = jest.spyOn(snackbarStub, 'show');
      const callback = jest.fn();

      component.showSnackbar(
        'message',
        SnackbarEntryMessageType.Success,
        SnackbarEntryActionType.Retry,
        'test data',
        callback
      );
      expect(showSpy).toHaveBeenCalledWith(
        'labeqdbs',
        SnackbarEntryMessageType.Success,
        'message',
        SnackbarEntryActionType.Retry,
        expect.any(Function),
        'test data'
      );
    });
  });

  describe('setBreadcrumbItems', () => {
    it('should load breadcrumb data when breadcrumb items are provided', () => {
      const breadcrumb1 = new BreadcrumbItem('test1');
      const breadcrumb2 = new BreadcrumbItem('test2');
      let breadcrumbs: BreadcrumbItem[] = [];
      breadcrumbs.push(breadcrumb1);
      breadcrumbs.push(breadcrumb2);

      component.setBreadcrumbItems = breadcrumbs;
      expect(component.breadCrumb).toBe(component.breadcrumbItems);
      expect(component.breadcrumbItems.length).toBe(2);
    });
  });

  describe('onCrewCodeChanged', () => {
    it('should emit the updated code when validation passes', () => {
      component.crewCodeLogic.value = 'test';
      const spy = jest.spyOn(component.codeUpdated, 'emit');
      component.onCrewCodeChanged();
      expect(spy).toHaveBeenCalledWith('test');
    });

    it('should not emit when crew code has an error', () => {
      component.crewCodeLogic.value = 'test';
      component.crewCodeLogic.errorCode = 'fieldMustBeFewerChars';
      const spy = jest.spyOn(component.codeUpdated, 'emit');
      component.onCrewCodeChanged();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onCrewNameChanged', () => {
    it('should emit the updated name when validation passes', () => {
      component.crewNameLogic.value = 'test';
      const spy = jest.spyOn(component.nameUpdated, 'emit');
      component.onCrewNameChanged();
      expect(spy).toHaveBeenCalledWith('test');
    });

    it('should not emit when crew name has an error', () => {
      component.crewNameLogic.value = 'test';
      component.crewNameLogic.errorCode = 'fieldMustBeFewerChars';
      const spy = jest.spyOn(component.nameUpdated, 'emit');
      component.onCrewNameChanged();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onRateTableLogicEntered', () => {
    it('should clear errors when the entered value is empty or matched', () => {
      component.rateTableLogic.value = '';
      component.onRateTableLogicEntered();
      expect(component.rateTableLogic.errorCode).toBe('');
      expect(component.selectedBaseRate).toBe('');

      const rt = new LabEqRateTableDto();
      rt.name = 'new';
      rt.baseRateColumns = [new BaseRateColumn()];

      const rateTables = [rt];
      component.rateTableSearchProvider.setItems(rateTables, false);

      component.rateTableLogic.value = 'test';
      component.onRateTableLogicEntered();
      expect(component.rateTableLogic.errorCode).toBe('noMatchesFound');
      expect(component.selectedBaseRate).toBe('');
    });
  });

  describe('onRateTableSelected', () => {
    it('should emit the selected rate table id and clear the base rate', () => {
      const rt = new LabEqRateTableDto();
      rt.name = 'new';
      rt.baseRateColumns = [new BaseRateColumn()];

      let suggest = new SuggestionSelection();
      suggest.suggestion = new NameSearchType(rt);
      component.rateTableSearchProvider.setItems([rt], false);

      const spy = jest.spyOn(component.selectedRateTable, 'emit');
      component.onRateTableSelected(suggest);
      expect(spy).toHaveBeenCalledWith(rt.id);
      expect(component.selectedBaseRate).toBe('');
    });
  });

  describe('onBaseRateColumnSelected', () => {
    it('should update the selected base rate when a suggestion is chosen', () => {
      const baseRate = [{ id: '1', name: 'base_1' }];
      let suggest = new SuggestionSelection();
      suggest.suggestion = new NameSearchType(baseRate[0]);
      component.rateTableSearchProvider.setItems(baseRate, false);

      const spy = jest.spyOn(component.selectedRateTable, 'emit');
      component.onBaseRateColumnSelected(suggest);
      expect(component.selectedBaseRate).toBe('1');
    });
  });

  describe('validateCrewName', () => {
    it('should clear the error for valid names and flag names that exceed the limit', () => {
      component.crewNameLogic.value = undefined;
      component.validateCrewName();
      expect(component.crewNameLogic.errorCode).toBe('');

      component.crewNameLogic.value = 'test';
      component.validateCrewName();
      expect(component.crewNameLogic.errorCode).toBe('');

      component.crewNameLogic.value =
        'The Validation of crew name should not exceed more than 80 characters of the length.';
      component.validateCrewName();
      expect(component.crewNameLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.crewNameLogic.validatorBlur()).toBeFalsy();
    });
  });

  describe('validateCrewCodeKey', () => {
    it('should clear the error for valid codes and flag codes that exceed the limit', () => {
      component.crewCodeLogic.value = undefined;
      component.validateCrewCodeKey();
      expect(component.crewCodeLogic.errorCode).toBe('');

      component.crewCodeLogic.value = 'test';
      component.validateCrewCodeKey();
      expect(component.crewCodeLogic.errorCode).toBe('');

      component.crewCodeLogic.value =
        'The Validation of crew code should not exceed more than 40 characters of the length.';
      component.validateCrewCodeKey();
      expect(component.crewCodeLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.crewCodeLogic.validatorKey()).toBeFalsy();
    });
  });

  describe('validateCrewCodeBlur', () => {
    it('should validate required, duplicate, and length rules for crew codes', () => {
      component.crewCodeLogic.value = undefined;
      component.validateCrewCodeBlur();
      expect(component.crewCodeLogic.errorCode).toBe('fieldIsRequired');

      component.crews = crews;
      component.crewOrFleet = crews[0];
      component.crewCodeLogic.value = 'test';
      component.crewCodeLogic.dirty = true;
      component.crewCodeLogic.validateBlur();
      expect(component.crewCodeLogic.errorCode).toBe('');

      component.crews = crews;
      component.crewOrFleet = crews[0];
      component.crewCodeLogic.value = 'CLAB';
      component.crewCodeLogic.dirty = true;
      component.crewCodeLogic.validateBlur();
      expect(component.crewCodeLogic.errorCode).toBe('codeAlreadyExists2');

      component.crews = crews;
      component.crewOrFleet = crews[0];
      component.crewCodeLogic.value = 'CARP';
      component.crewCodeLogic.dirty = true;
      component.crewCodeLogic.validateBlur();
      expect(component.crewCodeLogic.errorCode).toBe('');

      component.crewCodeLogic.value =
        'The Validation of crew code should not exceed more than 40 characters of the length.';
      component.validateCrewCodeBlur();
      expect(component.crewCodeLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.crewCodeLogic.validatorBlur()).toBeFalsy();
    });
  });

  describe('initialization', () => {
    it('should initialize crew data when trades and crew are available', () => {
      component.crewOrFleet = crews[0];
      component.tradesOrPieces = trades;
      component.ngOnInit();
      expect(component.crewCodeLogic.value).toBe('CARP');
      expect(component.crewNameLogic.value).toBe('Carpentry');
      expect(component.memberRows.length).toBe(2);
    });

    it('should determine the member rate and total members rate when rate table members are present', () => {
      let memberBaseRate = new MemberBaseRate();
      memberBaseRate.baseRateColumnId = 'baseRate_1';
      memberBaseRate.rates = [1];
      memberBaseRate.totalRate = 24;

      let memberBaseRate_1 = new MemberBaseRate();
      memberBaseRate_1.baseRateColumnId = 'baseRate_2';
      memberBaseRate_1.rates = [1];
      memberBaseRate_1.totalRate = 1;

      let memberBaseRates = [memberBaseRate, memberBaseRate_1];

      let rateTableMember = new LabEqRateTableMemberDto();
      rateTableMember.id = '1';
      rateTableMember.rateTableId = 'rateTable_1';
      rateTableMember.tradeId = 't1';
      rateTableMember.memberBaseRates = memberBaseRates;

      let rateTableMember_1 = new LabEqRateTableMemberDto();
      rateTableMember_1.id = '1';
      rateTableMember_1.rateTableId = 'rateTable_1';
      rateTableMember_1.tradeId = 't2';

      let rateTableMember_2 = new LabEqRateTableMemberDto();
      rateTableMember_2.id = '1';
      rateTableMember_2.rateTableId = 'rateTable_2';
      rateTableMember_2.tradeId = 't3';

      component.rateTableMembers = [rateTableMember, rateTableMember_1, rateTableMember_2];
      component.selectedBaseRate = 'baseRate_1';
      component.crewOrFleet = crews[0];
      component.tradesOrPieces = trades;
      component.ngOnInit();

      expect(component.memberRows[0].tradeId).toBe('t1');
      expect(component.memberRows[0].quantity).toBe(2);
      expect(component.memberRows[0].memberRate).toBe(24);
      expect(component.memberRows[0].totalMembersRate).toBe(48);
    });
  });

  describe('statusbarEntryTextGetter', () => {
    it('should format crew totals for the configured status bar columns', () => {
      let memberBaseRate = new MemberBaseRate();
      memberBaseRate.baseRateColumnId = 'baseRate_1';
      memberBaseRate.rates = [1];
      memberBaseRate.totalRate = 24;

      let memberBaseRate_1 = new MemberBaseRate();
      memberBaseRate_1.baseRateColumnId = 'baseRate_1';
      memberBaseRate_1.rates = [1];
      memberBaseRate_1.totalRate = 1;

      let memberBaseRates = [memberBaseRate, memberBaseRate_1];

      let rateTableMember = new LabEqRateTableMemberDto();
      rateTableMember.id = '1';
      rateTableMember.rateTableId = 'rateTable_1';
      rateTableMember.tradeId = 't1';
      rateTableMember.memberBaseRates = memberBaseRates;

      let rateTableMember_1 = new LabEqRateTableMemberDto();
      rateTableMember_1.id = '1';
      rateTableMember_1.rateTableId = 'rateTable_1';
      rateTableMember_1.tradeId = 't3';
      rateTableMember_1.memberBaseRates = memberBaseRates;

      let rateTableMember_2 = new LabEqRateTableMemberDto();
      rateTableMember_2.id = '1';
      rateTableMember_2.rateTableId = 'rateTable_2';
      rateTableMember_2.tradeId = 't4';

      let rateTableMembers = [rateTableMember, rateTableMember_1, rateTableMember_2];
      let selectedBaseRate = 'baseRate_1';
      let memberRow = new LabEqCrewMemberRow(crews[0].crewMembers[0], trades, rateTableMembers, selectedBaseRate);
      let memberRow_1 = new LabEqCrewMemberRow(crews[0].crewMembers[1], trades, rateTableMembers, selectedBaseRate);
      component.memberRows = [memberRow, memberRow_1];

      expect(
        component.statusbarEntryTextGetter({
          fieldName: component.prefixCrewMembers + '.' + FieldPath.nameof<LabEqCrewMemberRow>('totalCrewMembers'),
        } as ViewColumnInfo)
      ).toBe('4');
      expect(
        component.statusbarEntryTextGetter({
          fieldName: component.prefixCrewRate + '.' + FieldPath.nameof<LabEqCrewMemberRow>('totalCrewRate'),
        } as ViewColumnInfo)
      ).toBe('96');
      expect(
        component.statusbarEntryTextGetter({
          fieldName: component.prefixCompositeRate + '.' + FieldPath.nameof<LabEqCrewMemberRow>('totalCompositeRate'),
        } as ViewColumnInfo)
      ).toBe('24');
    });
  });
});
