import { Component } from "@angular/core"
import { SettingsManager } from "../../common/settings/SettingsManager"
import { ViewerSettings } from "../estimating/ViewerSettings"

@Component({
    selector: "settings",
    templateUrl: "./SettingsComponent.html",
    styleUrls: [
        "./SettingsComponent.css"
    ]
})
export class SettingsComponent {
    constructor(private readonly settingsManager: SettingsManager) {
        if (!this.settingsManager.isLoaded)
            this.settingsManager.settingsLoaded.subscribe(() => this.setViewerSettings());
        else
            this.setViewerSettings();
    }

    private viewerSettings: ViewerSettings;
    private setViewerSettings() {
        this.viewerSettings = this.settingsManager.getOrCreate<ViewerSettings>(ViewerSettings.name);
    }

    get embedViewer3D() {
        return this.viewerSettings && this.viewerSettings.embedViewer3D;
    }

    set embedViewer3D(value: boolean) {
        this.viewerSettings.embedViewer3D = value;
        this.dirty = true;
    }

    dirty = false;

    submit() {
        this.settingsManager.save();
    }
}
