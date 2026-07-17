import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ChooseCrewComponent } from './choose-crew.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SuggestionSelection, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import {
  LabEqCrewDto,
  LabEqDbDto,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  MockLabEqCrewDto,
  MockLabEqDbDto,
  MockLabEqRateTableDto,
  MockLabEqRateTableMemberDto,
  MockLabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

describe('ChooseCrewComponent', () => {
  let component: ChooseCrewComponent;
  let fixture: ComponentFixture<ChooseCrewComponent>;
  let labEqDatabases: LabEqDbDto[];
  let labEqTrades: LabEqTradeDto[];
  let labEqCrews: LabEqCrewDto[];
  let labEqLaborRateTables: LabEqRateTableDto[];
  let labEqLaborRateTableMembers: LabEqRateTableMemberDto[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();

    fixture = TestBed.createComponent(ChooseCrewComponent);
    component = fixture.componentInstance;

    let store = {};
    const mocksessionStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      },
    };
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(mocksessionStorage.getItem);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(mocksessionStorage.setItem);

    labEqDatabases = MockLabEqDbDto.getMockDbs();
    labEqTrades = MockLabEqTradeDto.getMockTrades();
    labEqCrews = MockLabEqCrewDto.getMockCrews();
    labEqLaborRateTables = MockLabEqRateTableDto.getMockRateTables();
    labEqLaborRateTableMembers = MockLabEqRateTableMemberDto.getMockRateTableMembers();

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('loadData', () => {
    it('should handle undefined inputs gracefully when called with all undefined', () => {
      component.loadData(undefined, undefined, undefined, undefined, undefined);

      expect(component.state.allDatabases).toEqual([]);
      expect(component.state.allRateTables).toEqual([]);
      expect(component.state.allRateTableMembers).toEqual([]);
      expect(component.state.allTrades).toEqual([]);
      expect(component.state.allCrews).toEqual([]);
    });

    it('should initialize empty state and search providers when called with empty arrays', () => {
      component.loadData([], [], [], [], []);

      expect(component.state.allDatabases).toEqual([]);
      expect(component.state.allRateTables).toEqual([]);
      expect(component.state.allRateTableMembers).toEqual([]);
      expect(component.state.allTrades).toEqual([]);
      expect(component.state.allCrews).toEqual([]);
      expect(component.databaseSearchProvider.allItems).toEqual([]);
      expect(component.crewTextInputLogic.value).toEqual('');
      expect(component.databaseTextInputLogic.value).toEqual('');
    });

    it('should set all the details on load from state when session data and crewCode are provided', () => {
      component.state.selectedCrew = labEqCrews[0];
      component.state.selectedDatabase = labEqDatabases[0];
      component.state.selectedRateTable = labEqLaborRateTables[0];
      component.state.selectedColumn = labEqLaborRateTables[0].baseRateColumns[0];
      let selection = {
        databaseId: labEqDatabases[0].id,
        crewCode: labEqCrews[0].code,
        rateTableName: labEqLaborRateTables[0].name,
        rateTableColumnName: labEqLaborRateTables[0].baseRateColumns[0].name,
        rate: 1,
      };

      sessionStorage.setItem('chooseCrewSelections', JSON.stringify(selection));
      component.loadData(
        labEqDatabases,
        labEqTrades,
        labEqCrews,
        labEqLaborRateTables,
        labEqLaborRateTableMembers,
        labEqCrews[0].code
      );

      expect(component.crewTextInputLogic.value).toEqual(labEqCrews[0].code + ' ' + labEqCrews[0].name);
      expect(component.databaseTextInputLogic.value).toEqual(labEqDatabases[0].name);
      expect(component.rateTableTextInputLogic.value).toEqual(labEqLaborRateTables[0].name);
      expect(component.rateTableColumnTextInputLogic.value).toEqual(labEqLaborRateTables[0].baseRateColumns[0].name);
      expect(component.state.allDatabases).toEqual(labEqDatabases);
      expect(component.state.allCrews).toEqual(labEqCrews);
      expect(component.databaseSearchProvider.allItems).toEqual(labEqDatabases);
    });
  });

  describe('onClickedOk', () => {
    it('should emit the popup selection result on ok click', () => {
      component.state.selectedCrew = labEqCrews[0];
      component.state.selectedDatabase = labEqDatabases[0];
      component.state.selectedRateTable = labEqLaborRateTables[0];
      component.state.selectedColumn = labEqLaborRateTables[0].baseRateColumns[0];
      component.state.compositeRate = 5;

      let okSpy = jest.spyOn(component.confirmClicked, 'emit');
      const selectionResult = {
        databaseId: labEqDatabases[0].id,
        crewCode: labEqCrews[0].code,
        rateTableName: labEqLaborRateTables[0].name,
        rateTableColumnName: labEqLaborRateTables[0].baseRateColumns[0].name,
        rate: 5,
      };
      component.onClickedOk();
      expect(okSpy).toHaveBeenCalledWith(selectionResult);
      expect(JSON.parse(sessionStorage.getItem('chooseCrewSelections'))).toEqual(selectionResult);
    });
  });

  describe('onClickedCancel', () => {
    it('should emit cancelClicked and restore selections from session storage when cancelled', () => {
      let cancelSpy = jest.spyOn(component.cancelClicked, 'emit');
      let selection = {
        databaseId: labEqDatabases[0].id,
        crewCode: labEqCrews[0].code,
        rateTableName: labEqLaborRateTables[0].name,
        rateTableColumnName: labEqLaborRateTables[0].baseRateColumns[0].name,
        rate: 1,
      };

      component.state.allDatabases = labEqDatabases;
      component.state.allCrews = labEqCrews;
      component.state.allRateTables = labEqLaborRateTables;
      component.state.allRateTableMembers = labEqLaborRateTableMembers;

      sessionStorage.setItem('chooseCrewSelections', JSON.stringify(selection));
      component.onClickedCancel();

      expect(cancelSpy).toHaveBeenCalled();
      expect(component.databaseTextInputLogic.value).toEqual(labEqDatabases[0].name);
      expect(component.rateTableTextInputLogic.value).toEqual(labEqLaborRateTables[0].name);
      expect(component.rateTableColumnTextInputLogic.value).toEqual(labEqLaborRateTables[0].baseRateColumns[0].name);
    });
  });

  describe('onClickedClearAllFields', () => {
    it('should clear all selected state and reset search providers when ClearAllFields is clicked', () => {
      component.state.selectedCrew = labEqCrews[0];
      component.state.selectedDatabase = labEqDatabases[0];
      component.state.selectedRateTable = labEqLaborRateTables[0];
      component.state.selectedColumn = labEqLaborRateTables[0].baseRateColumns[0];

      component.onClickedClearAllFields();

      expect(component.state.selectedCrew).toBeUndefined();
      expect(component.state.selectedDatabase).toBeUndefined();
      expect(component.state.selectedRateTable).toBeUndefined();
      expect(component.state.selectedColumn).toBeUndefined();
      expect(component.crewTextInputLogic.value).toEqual('');
      expect(component.databaseTextInputLogic.value).toEqual('');
      expect(component.rateTableTextInputLogic.value).toEqual('');
      expect(component.rateTableColumnTextInputLogic.value).toEqual('');
    });
  });

  describe('onCrewSelected', () => {
    it('should set selected crew in state when a crew is selected', () => {
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqCrews[0] as any;
      component.state.crews = labEqCrews;
      component.state.allTrades = labEqTrades;

      component.onCrewSelected(suggestionSelection);

      expect(component.state.selectedCrew).toEqual(labEqCrews[0]);
    });
  });

  describe('onDatabaseSelected', () => {
    it('should set database and populate crews, rate tables and columns search providers when a database is selected', () => {
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqDatabases[0] as any;

      component.state.allCrews = labEqCrews;
      component.state.allRateTables = labEqLaborRateTables;

      component.onDatabaseSelected(suggestionSelection);

      expect(component.state.selectedDatabase).toEqual(labEqDatabases[0]);
      expect(component.crewSearchProvider.allItems).toBeDefined();
      expect(component.crewSearchProvider.suggestions).toBeDefined();
      expect(component.rateTableSearchProvider.allItems).toBeDefined();
      expect(component.rateTableSearchProvider.suggestions).toBeDefined();
      expect(component.rateTableColumnSearchProvider.allItems).toBeDefined();
      expect(component.rateTableColumnSearchProvider.suggestions).toBeDefined();
      expect(component.databaseTextInputLogic.value).toEqual(labEqDatabases[0].name);
    });
  });

  describe('onRateTableSelected', () => {
    it('should set selected rate table and update rate table column search providers when a rate table is selected', () => {
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqLaborRateTables[0] as any;
      component.state.rateTables = labEqLaborRateTables;

      component.onRateTableSelected(suggestionSelection);

      expect(component.state.selectedRateTable).toEqual(labEqLaborRateTables[0]);
      expect(component.rateTableColumnSearchProvider.allItems).toEqual(labEqLaborRateTables[0].baseRateColumns);
      expect(component.rateTableColumnSearchProvider.suggestions).toEqual(labEqLaborRateTables[0].baseRateColumns);
      expect(component.rateTableTextInputLogic.value).toEqual(labEqLaborRateTables[0].name);
    });
  });

  describe('onRateTableColumnSelected', () => {
    it('should set selected rate table column and update column text input when a column is selected', () => {
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqLaborRateTables[0].baseRateColumns[0] as any;
      component.state.selectedRateTable = labEqLaborRateTables[0];

      component.onRateTableColumnSelected(suggestionSelection);

      expect(component.state.selectedColumn).toEqual(labEqLaborRateTables[0].baseRateColumns[0]);
      expect(component.rateTableColumnTextInputLogic.value).toEqual(labEqLaborRateTables[0].baseRateColumns[0].name);
    });
  });
});
