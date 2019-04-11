// import { SettingsLogic } from "./SettingsLogic"
// import { BaseSettings } from './BaseSettings';
// import { UserSettingsDto } from "../dto/UserSettings"
// import { ViewerSettings } from 'estimating/ViewerSettings'
// import '../extensions/ObjectExtensions';

// describe(SettingsLogic.name, () => {
//     it("should be able to register BaseSettings", () => {
//         const subject = new SettingsLogic();
//         subject.register(BaseSettings);
//         expect(subject.hasType(BaseSettings)).toBeTruthy();
//     });

//     it("should throw when getting unregister BaseSettings", () => {
//         const subject = new SettingsLogic();
//         expect(() => subject.getOrCreatePair(BaseSettings.name)).toThrow(new Error(SettingsLogic.typeNotFound));
//     });

//     it("should get registered BaseSettings", () => {
//         // Set up
//         const subject = new SettingsLogic();
//         subject.register(BaseSettings);

//         const pair = subject.getOrCreatePair(BaseSettings.name);
//         expect(pair.dirty).toBeTruthy();
//         expect(pair.settings).toBeDefined();
//         expect(pair.settings instanceof BaseSettings).toBeTruthy();
//     });

//     it("should parse empty setting", () => {
//         // Set up
//         const subject = new SettingsLogic();
//         subject.register(BaseSettings);
//         const userSettings = <UserSettingsDto>{email: "user@example.com", data: "{}"};

//         const dirty = subject.parse(userSettings);
//         expect(dirty).toBeFalsy();
//     });

//     it("should parse ViewerSettings", () => {
//         // Set up
//         const subject = new SettingsLogic();
//         subject.register(ViewerSettings);
//         const userSettings = <UserSettingsDto>{ email: "user@example.com", data: '{"ViewerSettings":{"embedViewer3D":false}}' };

//         const dirty = subject.parse(userSettings);
//         expect(dirty).toBeFalsy();

//         const pair = subject.getOrCreatePair<ViewerSettings>(ViewerSettings.name);
//         expect(pair.dirty).toBeFalsy();
//         expect(pair.settings).toBeDefined();
//         expect(pair.settings instanceof ViewerSettings).toBeTruthy();
//         expect(pair.settings.embedViewer3D).toBeFalsy();
//     });
// });
