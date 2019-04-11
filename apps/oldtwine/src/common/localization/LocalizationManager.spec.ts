// import { LocalizationManager, TransUnit, Translation } from "./LocalizationManager"
// // Note: Must match supported language
// import { GermanTranslation } from "./strings.de-DE"

// describe(LocalizationManager.name, () => {
//     it("Should find Generic_Project", () => {
//         const subject = new LocalizationManager();
//         expect(subject.getString("Generic_Project")).toBe("Project");
//     });

//     it("Should find Generic_Project for de-DE", () => {
//         const key = "Generic_Project";
//         const subject = new LocalizationManager();
//         subject.setLanguage("de-DE");
//         const expected = (GermanTranslation as Translation).transUnits.mustFind(tu => tu.id == key).target;
//         expect(subject.getString(key) == expected).toBeTruthy();
//     });
// });
