import { Injectable, EventEmitter } from "@angular/core";
import { BaseSettings } from "./BaseSettings"
import { SettingsLogic } from "./SettingsLogic"
import { UserSettingsServiceClient } from "../../app/estimating/serviceClients/UserSettingsServiceClient"
import { UserSettingsDto } from "../../common/dto/UserSettings"

// User setting manager
@Injectable({ providedIn: "root" })
export class SettingsManager extends SettingsLogic {
    settingsLoaded: EventEmitter<any> = new EventEmitter();

    constructor(private readonly client: UserSettingsServiceClient) {
        super();
    }

    isLoaded = false;

    load() {
        this.client.getCurrent().subscribe(
            data => {
                if (this.parse(data as UserSettingsDto))
                    this.save();
                this.isLoaded = true;
                this.settingsLoaded.emit(null);
            },
            error => {
                this.client.logError('Error loading user settings:', error);
            });
    }

    save() {
        // Serialize and save
        this.userSettings.data = JSON.stringify(this.sessionSettings);
        this.client.update(Object.throwIfUndefined(this.userSettings.id), this.userSettings).subscribe(
            () => {},
            error => {
                console.log('Error saving user settings:');
                console.log(error);
            }
        );
    }

    // get settings by type name and, if none, create one
    getOrCreate<T extends BaseSettings>(typeName: string): T {
        const pair = super.getOrCreatePair(typeName);
        if (pair.dirty)
            this.save();
        return pair.settings as T;
    }
}
