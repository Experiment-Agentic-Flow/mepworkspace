// import { ViewerSettings } from "./ViewerSettings"

// describe(ViewerSettings.name, () => {
//     it("should create ViewerSettings with defaults", () => {
//         const settings = new ViewerSettings();
//         expect(settings.embedViewer3D).toBeTruthy();
//     });

//     it("should upgrade defaults without structural change", () => {
//         const settings = new ViewerSettings();
//         expect(settings.upgrade({})).toBeFalsy();
//     });

//     it("should upgrade successfully", () => {
//         const settings = new ViewerSettings();
//         expect(settings.upgrade({ "embedViewer3D": false })).toBeFalsy();
//         expect(settings.embedViewer3D).toBeFalsy();
//     });
// });