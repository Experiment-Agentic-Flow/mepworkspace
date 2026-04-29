import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ChooseCrewComponent } from './choose-crew.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SuggestionSelection, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, MockLabEqCrewDto, MockLabEqDbDto, MockLabEqRateTableDto, MockLabEqRateTableMemberDto, MockLabEqTradeDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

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
          }
        })
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseCrewComponent);
    component = fixture.componentInstance;

    let store = {};
    const mocksessionStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      }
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
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('loadData', () => {
    it("should load data", () => {
      component.loadData(undefined, undefined, undefined, undefined, undefined);

      component.loadData([], [], [], [], []);
      expect(component.state.allDatabases).toBeDefined();
      expect(component.state.allRateTables).toBeDefined();
      expect(component.state.allRateTableMembers).toBeDefined();
      expect(component.state.allTrades).toBeDefined();
      expect(component.state.allCrews).toBeDefined();

    });

    it("should set all the details on load from state", () => {
      component.state.selectedCrew = labEqCrews[0];
      component.state.selectedDatabase = labEqDatabases[0];
      component.state.selectedRateTable = labEqLaborRateTables[0];
      component.state.selectedColumn = labEqLaborRateTables[0].baseRateColumns[0];
      let selection = { databaseId: labEqDatabases[0].id, crewCode: labEqCrews[0].code, rateTableName: labEqLaborRateTables[0].name, rateTableColumnName: labEqLaborRateTables[0].baseRateColumns[0].name, rate: 1 };

      sessionStorage.setItem("chooseCrewSelections", JSON.stringify(selection));
      component.loadData(labEqDatabases, labEqTrades, labEqCrews, labEqLaborRateTables, labEqLaborRateTableMembers, labEqCrews[0].code);
      expect(component.crewTextInputLogic.value).toEqual(labEqCrews[0].code + " " + labEqCrews[0].name);
      expect(component.databaseTextInputLogic.value).toEqual(labEqDatabases[0].name);
      expect(component.rateTableTextInputLogic.value).toEqual(labEqLaborRateTables[0].name);
      expect(component.rateTableColumnTextInputLogic.value).toEqual(labEqLaborRateTables[0].baseRateColumns[0].name);

    });
  });

  describe('onClickedOk', () => {
    it("should emit the popup selection result on ok click", () => {
      component.state.selectedCrew = labEqCrews[0];
      component.state.selectedDatabase = labEqDatabases[0];
      component.state.selectedRateTable = labEqLaborRateTables[0];
      component.state.selectedColumn = labEqLaborRateTables[0].baseRateColumns[0];
      component.state.compositeRate = 5;

      let okSpy = jest.spyOn(component.confirmClicked,'emit');
      const selectionResult = { databaseId: labEqDatabases[0].id, crewCode: labEqCrews[0].code, rateTableName: labEqLaborRateTables[0].name, rateTableColumnName: labEqLaborRateTables[0].baseRateColumns[0].name, rate: 5 };
      component.onClickedOk();
      expect(okSpy).toHaveBeenCalledWith(selectionResult);
      expect(JSON.parse(sessionStorage.getItem("chooseCrewSelections"))).toEqual(selectionResult);

    });
  });

  describe('onClickedCancel', () => {
    it("should emit on cancel click",()=>{
      let cancelSpy = jest.spyOn(component.cancelClicked,'emit');
      let selectSpy = jest.spyOn(component,'select');
      let selection = { databaseId: labEqDatabases[0].id, crewCode: labEqCrews[0].code, rateTableName: labEqLaborRateTables[0].name, rateTableColumnName: labEqLaborRateTables[0].baseRateColumns[0].name, rate: 1 };

      component.state.allDatabases = labEqDatabases;
      component.state.allCrews = labEqCrews;
      component.state.allRateTables = labEqLaborRateTables;
      component.state.allRateTableMembers = labEqLaborRateTableMembers;

      sessionStorage.setItem("chooseCrewSelections", JSON.stringify(selection));
      component.onClickedCancel();
      expect(cancelSpy).toHaveBeenCalled();
      expect(selectSpy).toHaveBeenCalled();
    });
  });

  describe('onClickedClearAllFields', () => {
    it("should clear all fields on clicking ClearAllFields button",()=>{
      component.state.selectedCrew = labEqCrews[0];
      component.state.selectedDatabase = labEqDatabases[0];
      component.state.selectedRateTable = labEqLaborRateTables[0];
      component.state.selectedColumn = labEqLaborRateTables[0].baseRateColumns[0];

      component.onClickedClearAllFields();
      expect(component.state.selectedCrew).toBeUndefined();
      expect(component.state.selectedDatabase).toBeUndefined();
      expect(component.state.selectedRateTable).toBeUndefined();
      expect(component.state.selectedColumn).toBeUndefined();

    });
  });

  describe('onCrewSelected', () => {
    it("should set crew selected on Crew selection",()=>{
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqCrews[0] as any;
      component.state.crews = labEqCrews;
      component.state.allTrades = labEqTrades;

      component.onCrewSelected(suggestionSelection);
      expect(component.state.selectedCrew).toEqual(labEqCrews[0]);

    });
  });

  describe('onDatabaseSelected', () => {
    it("should set database and its respective crews, ratetables and columns on Database Selection",()=>{
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqDatabases[0] as any;
      component.crewSearchProvider.allItems = undefined;
      component.crewSearchProvider.suggestions = undefined;

      component.rateTableSearchProvider.allItems = undefined;
      component.rateTableSearchProvider.suggestions = undefined;

      component.rateTableColumnSearchProvider.allItems = undefined;
      component.rateTableColumnSearchProvider.suggestions = undefined;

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

    });
  });

  describe('onRateTableSelected', () => {
    it("should set rate table column lists on rate table selection",()=>{
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqLaborRateTables[0] as any;

      component.rateTableColumnSearchProvider.allItems = undefined;
      component.rateTableColumnSearchProvider.suggestions = undefined;
      component.state.rateTables = labEqLaborRateTables;

      component.onRateTableSelected(suggestionSelection);
      expect(component.state.selectedRateTable).toEqual(labEqLaborRateTables[0]);
      expect(component.rateTableColumnSearchProvider.allItems).toBeDefined();
      expect(component.rateTableColumnSearchProvider.suggestions).toBeDefined();
    });
  });

  describe('onRateTableColumnSelected', () => {
    it("should set rate table column selected on selection",()=>{
      let suggestionSelection = new SuggestionSelection();
      suggestionSelection.suggestion = labEqLaborRateTables[0].baseRateColumns[0] as any;
      component.state.selectedRateTable = labEqLaborRateTables[0];

      component.onRateTableColumnSelected(suggestionSelection);
      expect(component.state.selectedColumn).toEqual(labEqLaborRateTables[0].baseRateColumns[0]);

    });
  });
});