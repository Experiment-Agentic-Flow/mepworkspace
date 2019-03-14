import { Type } from "@angular/core";
import { BaseSettings } from "./BaseSettings"
import { UserSettingsDto } from "../../common/dto/UserSettings"

// User setting logic w/o relying on client
export class SettingsLogic {
    static readonly typeNotFound = "Setting type not found";

    protected settingTypes: { [typeName: string]: Type<any> } = {};
    // Session-based settings like 3D viewer's
    protected sessionSettings: { [typeName: string]: BaseSettings } = {};
    // A user's settings with above in JSON format
    protected userSettings: UserSettingsDto;

    register(type: Type<any>) {
        if (!this.settingTypes.hasOwnProperty(type.name))
            this.settingTypes[type.name] = type;
    }

    hasType(type: Type<any>): boolean {
        return this.settingTypes.hasOwnProperty(type.name);
    }

    parse(data: UserSettingsDto): boolean {
        this.userSettings = data;
        // Deserialize settings from user's
        const str = Object.throwIfUndefined(this.userSettings.data);
        const dict: { [typeName: string]: object } = JSON.parse(str);

        let dirty = false;
        Object.keys(dict).forEach(key => {
            if (this.settingTypes.hasOwnProperty(key)) {
                // Reconstruct or methods not found
                const settings = new this.settingTypes[key]();
                if (settings.upgrade(dict[key])) {
                    dirty = true;
                }
                this.sessionSettings[key] = settings;
            }
        });
        return dirty;
    }

    getOrCreatePair<T extends BaseSettings>(typeName: string): { settings: T, dirty: boolean } {
        if (this.sessionSettings.hasOwnProperty(typeName)) {
            return { settings: this.sessionSettings[typeName] as T, dirty: false };
        }

        if (!this.settingTypes.hasOwnProperty(typeName))
            throw new Error(SettingsLogic.typeNotFound);

        const settings = new this.settingTypes[typeName]();
        this.sessionSettings[typeName] = settings;

        return { settings: settings, dirty: true };
    }
}
