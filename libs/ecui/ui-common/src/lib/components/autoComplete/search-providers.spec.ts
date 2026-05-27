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

    beforeEach(() => subject = new NameSearchProvider<TestEntity>());

    describe('component creation', () => {
      it('should init properly', () => {
        expect(subject.canEdit).toBeTruthy();
        expect(subject.hasItems).toBeFalsy();
        expect(subject.suggestions.length).toBe(0);
      });
    });

    describe('suggest', () => {
      it('should handle entities and basic flows', () => {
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
        expect(subject.suggest("ft")).toBe(1); // ft
        expect(subject.suggest("mm")).toBe(0);

        expect(subject.getEnteredValue("m")).toBe('m');
        expect(subject.getEnteredId("m")).toBe('2');
        expect(subject.getEnteredValue("mm")).toBeUndefined();

        const ss = new SuggestionSelection();
        ss.suggestion = new NameSearchType<TestEntity>(entities[0]);
        expect(subject.getSelectedValue(ss)).toBe("ft");
      });
    });
  });

  describe('PlaceSearchType', () => {
    let subject: PlaceSearchType;

    beforeEach(() => subject = new PlaceSearchType("New York"));

    describe('toString', () => {
      it('should return the provided name', () => {
        expect(subject.toString()).toBe("New York");
        expect(subject.toString()).toBe("New York");
      });
    });
  });

  describe('SearchProvider', () => {
    let subject: SearchProvider;

    beforeEach(() => subject = new SearchProvider());

    describe('reloadSuggestions', () => {
      it('should have default behaviors', () => {
        subject.reloadSuggestions(false);
        let suggsel = new SuggestionSelection();
        expect(subject.canEdit).toBeFalsy();
        expect(subject.getSelectedValue(suggsel)).toBeFalsy();
        expect(subject.getSelectedObject(suggsel)).toBeFalsy();
        expect(subject.getEnteredValue("")).toBeFalsy();
        expect(subject.suggestions.length).toBe(0);
      });
    });
  });

  describe('UnitSearchProvider', () => {
    let subject: UnitSearchProvider;

    beforeEach(() => subject = new UnitSearchProvider());

    describe('component creation', () => {
      it('should init properly', () => {
        expect(subject.canEdit).toBeTruthy();
        expect(subject.hasItems).toBeFalsy();
        expect(subject.suggestions.length).toBe(0);
      });
    });

    describe('suggest', () => {
      it('should handle units and suggestions', () => {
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
        expect(subject.suggest("ft")).toBe(1); // ft
        expect(subject.suggest("mm")).toBe(0);

        expect(subject.getEnteredValue("m")).toBe('m');
        expect(subject.getEnteredValue("mm")).toBeUndefined();

        const ss = new SuggestionSelection();
        ss.suggestion = new UnitSearchType(units[0], "FT");
        expect(subject.getSelectedValue(ss)).toBe("FT");
      });
    });
  });

  describe('CodeAndNameSearchProvider', () => {
    let subject: CodeAndNameSearchProvider<{code: string, name: string}>;

    beforeEach(() => subject = new CodeAndNameSearchProvider());

    describe('component creation', () => {
      it('should init properly', () => {
        expect(subject.canEdit).toBeTruthy();
        expect(subject.hasItems).toBeFalsy();
        expect(subject.suggestions.length).toBe(0);
      });
    });

    describe('suggest', () => {
      it('should handle code/name items and selection', () => {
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

        subject.findItem("CARP");
        subject.matchItem("CARP");
        subject.matchItemCode("CARP");

        const ss = new SuggestionSelection();
        ss.suggestion = new CodeAndNameSearchType(trades[0], "CARP");
        expect(subject.getSelectedValue(ss)).toBe("CARP");
      });
    });
  });

  describe('CodeNumberAndNameSearchProvider', () => {
    let subject: CodeNumberAndNameSearchProvider<{code: string, name: string}>;

    beforeEach(() => subject = new CodeNumberAndNameSearchProvider());

    describe('component creation', () => {
      it('should init properly', () => {
        expect(subject.canEdit).toBeTruthy();
        expect(subject.hasItems).toBeFalsy();
        expect(subject.suggestions.length).toBe(0);
      });
    });

    describe('suggest', () => {
      it('should format, find, match and suggest code/number/name items', () => {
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
        expect(subject.suggest(existingChoiceText)).toBe(1);
        expect(subject.suggest(nonExistingChoiceText)).toBe(0);

        var c1 = subject.findItem("4000");
        expect(c1.namedValue).toBe(choice2)
        var c2 = subject.matchItem(existingChoiceText);
        expect(c2.namedValue).toBe(choice2)
        var c3 = subject.matchItemCode(4000);
        expect(c3.namedValue).toBe(choice2)

        const ss = new SuggestionSelection();
        ss.suggestion = new CodeNumberAndNameSearchType(choices[0], "3000");
        expect(subject.getSelectedValue(ss)).toBe("3,000");
      });
    });
  });

});
