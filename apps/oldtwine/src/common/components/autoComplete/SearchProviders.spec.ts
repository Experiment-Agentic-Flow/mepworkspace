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
