import { UnitSearchProvider, UnitSearchType, SuggestionSelection } from "./SearchProviders"
import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';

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
    unit.unit = "ft";
    unit.abbreviations = "FT";
    units.push(unit);
    
    unit = new UnitDto();
    unit.id = "2";
    unit.name = "Meters";
    unit.unit = "m";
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

// import { NameSearchProvider } from "./SearchProviders"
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
