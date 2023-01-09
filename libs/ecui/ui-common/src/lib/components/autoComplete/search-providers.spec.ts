import { 
  NameSearchProvider, NameSearchType, UnitSearchProvider, UnitSearchType, SuggestionSelection, FormulaSearchProvider, FormulaSearchType, PlaceSearchType, SearchProvider, CodeAndNameSearchProvider, CodeAndNameSearchType} from "./search-providers"
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Formula } from "@hcworkspace/ecui/shared/formulas/feature";
import { UnitDto } from "@hcworkspace/ecui/shared/units/data-access";
import { LabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
// tslint:disable-next-line: nx-enforce-module-boundaries

class TestEntity {
  id: string;
  name: string;
}

describe("NameSearchProvider", () => {
  let subject: NameSearchProvider<TestEntity>;

  beforeEach(() => subject = new NameSearchProvider<TestEntity>());

  it("Should init properly", () => {
    expect(subject.canEdit).toBeTruthy();
    expect(subject.hasItems).toBeFalsy();
    expect(subject.suggestions.length).toBe(0);
  });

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

describe("PlaceSearchType", () => {
  let subject: PlaceSearchType;

  beforeEach(() => subject = new PlaceSearchType("New York"));

  it("Should init properly", () => {
    expect(subject.toString()).toBe("New York");
    expect(subject.toString()).toBe("New York");
  });
});

describe("SearchProvider", () => {
  let subject: SearchProvider;

  beforeEach(() => subject = new SearchProvider());

  it("Should init properly", () => {

    subject.reloadSuggestions(false);
    let suggsel = new SuggestionSelection();
    expect(subject.canEdit).toBeFalsy();
    expect(subject.getSelectedValue(suggsel)).toBeFalsy();
    expect(subject.getSelectedObject(suggsel)).toBeFalsy();
    expect(subject.getEnteredValue("")).toBeFalsy();
    expect(subject.suggestions.length).toBe(0);
  });
});

describe("UnitSearchProvider", () => {
  let subject: UnitSearchProvider;

  beforeEach(() => subject = new UnitSearchProvider());

  it("Should init properly", () => {
    expect(subject.canEdit).toBeTruthy();
    expect(subject.hasItems).toBeFalsy();
    expect(subject.suggestions.length).toBe(0);
  });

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

describe("FormulaSearchProvider", () => {
  let subject: FormulaSearchProvider;

  beforeEach(() => subject = new FormulaSearchProvider());

  it("Should init properly", () => {
    expect(subject.canEdit).toBeTruthy();
    expect(subject.hasItems).toBeFalsy();
    expect(subject.suggestions.length).toBe(0);
  });

  // TODO: Use right data
  it("can handle entities", () => {
    const formulas: Formula[] = [];
    let unit = new Formula();
    unit.id = "1";
    unit.name = "ft";
    formulas.push(unit);

    unit = new Formula();
    unit.id = "2";
    unit.name = "m";
    formulas.push(unit);

    expect(subject.suggest("ft")).toBe(0);
    expect(subject.suggest("")).toBe(-1);

    subject.setItems(formulas);
    subject.reloadSuggestions();

    expect(subject.hasItems).toBeTruthy();
    expect(subject.suggest("ft")).toBe(1); // ft
    expect(subject.suggest("mm")).toBe(0);

    //expect(subject.getEnteredValue("m")).toBe('m');
    expect(subject.getEnteredValue("mm")).toBeUndefined();

    const ss = new SuggestionSelection();
    ss.suggestion = new FormulaSearchType(formulas[0], 'ft');
    expect(subject.getSelectedValue(ss)).toBe("ft");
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

  it("Should init properly", () => {
    expect(subject.canEdit).toBeTruthy();
    expect(subject.hasItems).toBeFalsy();
    expect(subject.suggestions.length).toBe(0);
  });

  it("can handle data", () => {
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