import {
  NameSearchProvider, NameSearchType, UnitSearchProvider, UnitSearchType,
  SuggestionSelection, PlaceSearchType, SearchProvider,
  CodeAndNameSearchProvider, CodeAndNameSearchType
} from '@hcworkspace/ecui/ui-common'
import { UnitDto } from "@hcworkspace/ecui/shared/units/data-access";
import { FormulaSearchProvider } from "./formula-search-provider";
import { FormulaSearchType } from "./formula-search-type";

class TestEntity {
  id: string;
  name: string;
}

describe("NameSearchProvider", () => {
  let subject: NameSearchProvider<TestEntity>;

  beforeEach(() => subject = new NameSearchProvider<TestEntity>());

  describe("component creation", () => {
    it("Should init properly", () => { // COVERAGE_ONLY
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });
  });

  describe("setItems", () => {
    it("can handle entities", () => {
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

describe("PlaceSearchType", () => {
  let subject: PlaceSearchType;

  beforeEach(() => subject = new PlaceSearchType("New York"));

  describe("toString", () => {
    it("Should init properly", () => {
      expect(subject.toString()).toBe("New York");
      expect(subject.toString()).toBe("New York");
    });
  });
});

describe("SearchProvider", () => {
  let subject: SearchProvider;

  beforeEach(() => subject = new SearchProvider());

  describe("reloadSuggestions", () => {
    it("Should init properly", () => { // COVERAGE_ONLY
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

describe("UnitSearchProvider", () => {
  let subject: UnitSearchProvider;

  beforeEach(() => subject = new UnitSearchProvider());

  describe("component creation", () => {
    it("Should init properly", () => { // COVERAGE_ONLY
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });
  });

  describe("setItems", () => {
    it("can handle units", () => {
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

describe("FormulaSearchProvider", () => {
  let subject: FormulaSearchProvider;

  beforeEach(() => subject = new FormulaSearchProvider());

  describe("component creation", () => {
    it("Should init properly", () => { // COVERAGE_ONLY
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });
  });

  describe("setItems", () => {
    it("can handle entities", () => {
      const formulas: { id: string, name: string}[] = [];
      let formula = { id: "1", name: "formula1"}
      formulas.push(formula);

      formula = { id: "2", name: "formula2"}
      formulas.push(formula);

      expect(subject.suggest("formula1")).toBe(0);
      expect(subject.suggest("")).toBe(-1);

      subject.setItems(formulas);
      subject.reloadSuggestions();

      expect(subject.hasItems).toBeTruthy();
      expect(subject.suggest("formula1")).toBe(1);
      expect(subject.suggest("formulax")).toBe(0);

      //expect(subject.getEnteredValue("m")).toBe('m');
      expect(subject.getEnteredValue("formulax")).toBeUndefined();

      const ss = new SuggestionSelection();
      ss.suggestion = new FormulaSearchType(formulas[0], 'formula1');
      expect(subject.getSelectedValue(ss)).toBe("formula1");
    });
  });
});

// import { ProjectArchitectDto } from "../../../app/estimating/dto/ProjectArchitect"

// describe("ArchitectSearchProvider", () => {
//     let subject: NameSearchProvider<ProjectArchitectDto>;

//     beforeEach(() => subject = new NameSearchProvider<ProjectArchitectDto>());

//     it("Should init properly", () => {
//         expect(subject.canEdit).toBeTruthy();
//         expect(subject.hasItems).toBeFalsy();
//         expect(subject.suggestions.length).toBe(0);
//     });

//     it("Can accept architects", () => {
//         const archs = new Array<ProjectArchitectDto>();
//         archs.push({ name: "Arch1" } as ProjectArchitectDto);
//         archs.push({ name: "Arch Two" } as ProjectArchitectDto);
//         subject.setItems(archs);

//         expect(subject.suggestions.length).toBe(archs.length);

//         expect(subject.suggest("a")).toBe(2);
//         // Sorted suggestions
//         expect(subject.suggestions[0].toString() < subject.suggestions[1].toString()).toBeTruthy();
//         expect(subject.suggest("D")).toBe(0);

//         subject.addItem({ name: "Diff" } as ProjectArchitectDto);
//         subject.reloadSuggestions();
//         expect(subject.suggestions.length).toBe(archs.length + 1);
//         expect(subject.suggest("D")).toBe(1);
//     });
// });


describe("CodeAndNameSearchProvider", () => {
  let subject: CodeAndNameSearchProvider<{code: string, name: string}>;

  beforeEach(() => subject = new CodeAndNameSearchProvider());

  describe("component creation", () => {
    it("Should init properly", () => { // COVERAGE_ONLY
      expect(subject.canEdit).toBeTruthy();
      expect(subject.hasItems).toBeFalsy();
      expect(subject.suggestions.length).toBe(0);
    });
  });

  describe("setItems", () => {
    it("can handle data", () => {
      const trades: { id: string, code: string, name: string}[] = [];
      let trade = { id: "1", code: "CARP", name: "Carpenter"};
      trades.push(trade);

      trade = { id: "2", code: "CLAB", name: "Laborer"};
      trades.push(trade);

      subject.setItems(trades);
      subject.reloadSuggestions();

      expect(subject.hasItems).toBeTruthy();
      expect(subject.suggest("CARP")).toBe(1);
      expect(subject.suggest("XYZ")).toBe(0);

      //expect(subject.getEnteredValue("CARP")).toBe('CARP');
      //expect(subject.getEnteredValue("XYZ")).toBeUndefined();

      subject.findItem("CARP");
      subject.matchItem("CARP");
      subject.matchItemCode("CARP");

      const ss = new SuggestionSelection();
      ss.suggestion = new CodeAndNameSearchType(trades[0], "CARP");
      expect(subject.getSelectedValue(ss)).toBe("CARP");
    });
  });
});
