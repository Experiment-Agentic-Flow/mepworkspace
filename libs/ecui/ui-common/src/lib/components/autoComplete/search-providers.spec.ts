import {
  SuggestionSelection, SearchProvider, ISearchType } from "./search-provider";
import { PlaceSearchType } from "./place-search-type";
import { NameSearchType } from "./name-search-type";
import { NameSearchProvider } from "./name-search-provider";
import { UnitSearchType, UnitSearchProvider } from "./unit-search-provider";
import { CodeAndNameSearchType, CodeAndNameSearchProvider } from "./code-and-name-search-provider";
import {
  CodeNumberAndNameSearchProvider,
  CodeNumberAndNameSearchType} from "./code-number-and-name-search-provider"

class TestEntity {
  id: string;
  name: string;
}

class UnitDto {
  id: string;
  name: string;
  code: string;
  aliasCodes: string;
}

class LabEqTradeDto {
  id: string;
  code: string;
  name: string;
}

class VariableChoice {
  order: number;
  code: number;
  name: string;
}

describe('search-providers', () => {

  describe('NameSearchProvider', () => {
    let subject: NameSearchProvider<TestEntity>;

    beforeEach(() => {
      jest.resetAllMocks();
      subject = new NameSearchProvider<TestEntity>();
    });

    it('should initialize with canEdit true and empty suggestions when created', () => {
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });

    describe('suggest', () => {
      it('should return matching count when input matches an entity name', () => {
        const entities: TestEntity[] = [];
        let unit = new TestEntity();
        unit.id = "1";
        unit.name = "ft";
        entities.push(unit);

        unit = new TestEntity();
        unit.id = "2";
        unit.name = "m";
        entities.push(unit);

        subject.setItems(entities);
        subject.reloadSuggestions();

        expect(subject.hasItems).toBeTruthy();
        expect(subject.suggestions.length).toBe(2);

        expect(subject.suggest("ft")).toBe(1);
        expect(subject.suggestions[0].toString()).toBe("ft");

        expect(subject.suggest("mm")).toBe(0);
        expect(subject.suggestions.length).toBe(0);
      });

      it('should return entered value and id when input matches an entity name and undefined when not found', () => {
        const entities: TestEntity[] = [];
        let unit = new TestEntity();
        unit.id = "1";
        unit.name = "ft";
        entities.push(unit);

        unit = new TestEntity();
        unit.id = "2";
        unit.name = "m";
        entities.push(unit);

        subject.setItems(entities);

        expect(subject.getEnteredValue("m")).toBe('m');
        expect(subject.getEnteredId("m")).toBe('2');
        expect(subject.getEnteredValue("mm")).toBeUndefined();
        expect(subject.getEnteredId("mm")).toBeUndefined();
      });

      it('should return the selected entity name and object when getSelectedValue and getSelectedObject are called', () => {
        const entities: TestEntity[] = [];
        const unit = new TestEntity();
        unit.id = "1";
        unit.name = "ft";
        entities.push(unit);

        subject.setItems(entities);

        const ss = new SuggestionSelection();
        ss.suggestion = new NameSearchType<TestEntity>(entities[0]);
        expect(subject.getSelectedValue(ss)).toBe("ft");
        expect(subject.getSelectedObject(ss)).toBe(entities[0]);
        expect(subject.getSelectedItem(ss)).toBe(entities[0]);
        expect(ss.suggestion.toString()).toBe("ft");
        expect(ss.suggestion.getValue()).toBe(entities[0]);
        expect(ss.suggestion.getValueText()).toBe("ft");
      });

      it('should include the added item in suggestions when addItem is called', () => {
        const entity = new TestEntity();
        entity.id = "1";
        entity.name = "Added";

        subject.addItem(entity);

        expect(subject.hasItems).toBeTruthy();
        expect(subject.suggest("Added")).toBe(1);
        expect(subject.getEnteredValue("Added")).toBe("Added");
        expect(subject.getEnteredId("Added")).toBe("1");
      });
    });
  });

  describe('PlaceSearchType', () => {
    let subject: PlaceSearchType;

    beforeEach(() => {
      jest.resetAllMocks();
      subject = new PlaceSearchType("New York");
    });

    it('should return the provided name from toString, getValue, and getValueText when constructed', () => {
      expect(subject.toString()).toBe("New York");
      expect(subject.getValue()).toBe("New York");
      expect(subject.getValueText()).toBe("New York");
    });
  });

  describe('SearchProvider', () => {
    let subject: SearchProvider;

    beforeEach(() => {
      jest.resetAllMocks();
      subject = new SearchProvider();
    });

    it('should return false for canEdit and undefined for all getters when using base class defaults', () => {
      subject.reloadSuggestions(false);
      const suggsel = new SuggestionSelection();
      expect(subject.canEdit).toBeFalsy();
      expect(subject.getSelectedValue(suggsel)).toBeFalsy();
      expect(subject.getSelectedObject(suggsel)).toBeFalsy();
      expect(subject.getEnteredValue("")).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });

    it('should populate suggestions from allItems when reloadSuggestions is called with items present', () => {
      subject.allItems.push({ name: 'item1' });
      subject.allItems.push({ name: 'item2' });
      subject.reloadSuggestions();
      expect(subject.suggestions.length).toBe(2);
    });

    it('should return 0 from suggest when called with any input', () => {
      expect(subject.suggest("anything")).toBe(0);
    });
  });

  describe('UnitSearchProvider', () => {
    let subject: UnitSearchProvider;

    beforeEach(() => {
      jest.resetAllMocks();
      subject = new UnitSearchProvider();
    });

    it('should initialize with canEdit true and empty suggestions when created', () => {
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });

    describe('suggest', () => {
      it('should return matching count when input matches a unit code', () => {
        const units: UnitDto[] = [];
        let unit = new UnitDto();
        unit.id = "1";
        unit.name = "Feet";
        unit.code = "ft";
        unit.aliasCodes = "FT";
        units.push(unit);

        unit = new UnitDto();
        unit.id = "2";
        unit.name = "Meters";
        unit.code = "m";
        units.push(unit);

        subject.setItems(units);
        subject.reloadSuggestions();

        expect(subject.hasItems).toBeTruthy();
        expect(subject.suggestions.length).toBe(2);

        expect(subject.suggest("ft")).toBe(1);
        expect(subject.suggestions[0].toString()).toBe("ft");

        expect(subject.suggest("mm")).toBe(0);
        expect(subject.suggestions.length).toBe(0);
      });

      it('should return entered value when input matches a unit code and undefined when not found', () => {
        const units: UnitDto[] = [];
        const unit = new UnitDto();
        unit.id = "2";
        unit.name = "Meters";
        unit.code = "m";
        units.push(unit);

        subject.setItems(units);

        expect(subject.getEnteredValue("m")).toBe('m');
        expect(subject.getEnteredValue("mm")).toBeUndefined();

        expect(subject.matchItem("m")).toBeDefined();
        expect(subject.matchItem("m").toString()).toBe("m");
        expect(subject.matchItem("mm")).toBeUndefined();

        expect(subject.findItem("m")).toBeDefined();
        expect(subject.findItem("m").getValueText()).toBe("m");
      });

      it('should return the selected unit text when getSelectedValue is called', () => {
        const units: UnitDto[] = [];
        const unit = new UnitDto();
        unit.id = "1";
        unit.name = "Feet";
        unit.code = "ft";
        unit.aliasCodes = "FT";
        units.push(unit);

        subject.setItems(units);

        const ss = new SuggestionSelection();
        ss.suggestion = new UnitSearchType(units[0], "FT");
        expect(subject.getSelectedValue(ss)).toBe("FT");
        expect(ss.suggestion.toString()).toBe("FT");
        expect(ss.suggestion.getValue()).toBe(units[0]);
        expect(ss.suggestion.getValueText()).toBe("ft");
      });
    });
  });

  describe('CodeAndNameSearchProvider', () => {
    let subject: CodeAndNameSearchProvider<{code: string, name: string}>;

    beforeEach(() => {
      jest.resetAllMocks();
      subject = new CodeAndNameSearchProvider();
    });

    it('should initialize with canEdit true and empty suggestions when created', () => {
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });

    describe('suggest', () => {
      it('should return matching count when input matches item code or name', () => {
        const trades: LabEqTradeDto[] = [];
        let trade = new LabEqTradeDto();
        trade.id = "1";
        trade.name = "Carpenter";
        trade.code = "CARP";
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "2";
        trade.name = "Laborer";
        trade.code = "CLAB";
        trades.push(trade);

        subject.setItems(trades);
        subject.reloadSuggestions();

        expect(subject.hasItems).toBeTruthy();
        expect(subject.suggest("CARP")).toBe(1);
        expect(subject.suggest("XYZ")).toBe(0);
      });

      it('should find, match, and match by code correctly when querying items', () => {
        const trades: LabEqTradeDto[] = [];
        let trade = new LabEqTradeDto();
        trade.id = "1";
        trade.name = "Carpenter";
        trade.code = "CARP";
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "2";
        trade.name = "Laborer";
        trade.code = "CLAB";
        trades.push(trade);

        subject.setItems(trades);

        const found = subject.findItem("CARP");
        expect(found).toBeDefined();
        expect(found.namedValue.code).toBe("CARP");
        expect(found.toString()).toBe("CARP Carpenter");

        const matched = subject.matchItem("CARP Carpenter");
        expect(matched).toBeDefined();
        expect(matched.namedValue.code).toBe("CARP");

        const matchedByCode = subject.matchItemCode("CARP");
        expect(matchedByCode).toBeDefined();
        expect(matchedByCode.namedValue.code).toBe("CARP");

        expect(subject.getEnteredValue("CARP Carpenter")).toBe("CARP Carpenter");
        expect(subject.getEnteredValue("XYZ NonExistent")).toBeUndefined();
      });

      it('should return the selected code value when getSelectedValue is called', () => {
        const trades: LabEqTradeDto[] = [];
        const trade = new LabEqTradeDto();
        trade.id = "1";
        trade.name = "Carpenter";
        trade.code = "CARP";
        trades.push(trade);

        subject.setItems(trades);

        const ss = new SuggestionSelection();
        ss.suggestion = new CodeAndNameSearchType(trades[0], "CARP");
        expect(subject.getSelectedValue(ss)).toBe("CARP");
        expect(subject.getSelectedObject(ss)).toBe(trades[0]);
        expect(ss.suggestion.toString()).toBe("CARP");
        expect(ss.suggestion.getValue()).toBe("CARP");
        expect(ss.suggestion.getValueText()).toBe("CARP");
      });
    });
  });

  describe('CodeNumberAndNameSearchProvider', () => {
    let subject: CodeNumberAndNameSearchProvider<{code: string, name: string}>;

    beforeEach(() => {
      jest.resetAllMocks();
      subject = new CodeNumberAndNameSearchProvider();
    });

    it('should initialize with canEdit true and empty suggestions when created', () => {
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });

    describe('suggest', () => {
      it('should format, find, match and suggest code/number/name items when items are loaded', () => {
        const choices: VariableChoice[] = [];
        let choice1 = new VariableChoice();
        choice1.name = "3000 PSI";
        choice1.code = 3000;
        choices.push(choice1);

        let choice2 = new VariableChoice();
        choice2.name = "4000 PSI";
        choice2.code = 4000;
        choices.push(choice2);

        subject.setItems(choices);
        subject.reloadSuggestions();

        const existingChoiceText = subject.formatCodeAndName(4000, "4000 PSI");
        const nonExistingChoiceText = subject.formatCodeAndName(5000, "5000 PSI");
        expect(subject.hasItems).toBeTruthy();
        expect(subject.suggestions.length).toBe(2);
        expect(subject.suggest(existingChoiceText)).toBe(1);
        expect(subject.suggestions[0].namedValue).toBe(choice2);
        expect(subject.suggest(nonExistingChoiceText)).toBe(0);

        const c1 = subject.findItem("4000");
        expect(c1.namedValue).toBe(choice2);
        const c2 = subject.matchItem(existingChoiceText);
        expect(c2.namedValue).toBe(choice2);
        const c3 = subject.matchItemCode(4000);
        expect(c3.namedValue).toBe(choice2);

        const ss = new SuggestionSelection();
        ss.suggestion = new CodeNumberAndNameSearchType(choices[0], "3000");
        expect(subject.getSelectedValue(ss)).toBe("3,000");
        expect(subject.getSelectedObject(ss)).toBe(choices[0]);
        expect(ss.suggestion.getValue()).toBe(3000);
        expect(ss.suggestion.getValueText()).toBe("3,000");
      });

      it('should return entered value when getEnteredValue is called with a matching formatted code and undefined when not found', () => {
        const choices: VariableChoice[] = [];
        const choice = new VariableChoice();
        choice.name = "3000 PSI";
        choice.code = 3000;
        choices.push(choice);

        subject.setItems(choices);

        const existingText = subject.formatCodeAndName(3000, "3000 PSI");
        expect(subject.getEnteredValue(existingText)).toBe(existingText);
        expect(subject.getEnteredValue("9999 not-a-match")).toBeUndefined();
      });
    });
  });

});
