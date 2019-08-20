import { Component, OnInit, ViewChild, Injectable } from "@angular/core"
import { Location } from "@angular/common"
import { ActivatedRoute } from "@angular/router"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { FileHelper } from "../../common/utilities/FileHelper"
import { FileContainer } from "./FileContainer"
import { WindowProvider } from '../../common/utilities/WindowProvider'
import { SettingsManager } from '../../common/settings/SettingsManager'
import { ViewerSettings } from './ViewerSettings'
import { BimViewerComponent } from "./bim/BimViewerComponent"

@Component({
    selector: "project-files",
    templateUrl: "./ProjectFilesComponent.html"
})
export class ProjectFilesComponent extends FileContainer implements OnInit {
    companyHasLogo: boolean;
    projectRole: string;
    projectId: number;

    constructor(
        private readonly _client: ProjectServiceClient,
        private readonly _route: ActivatedRoute,
        private readonly _window: WindowProvider,
        private readonly _location: Location,
        private readonly _settingsManager: SettingsManager) {
        super();
        if (!this._settingsManager.isLoaded)
            this._settingsManager.settingsLoaded.subscribe(() => this.setViewerSettings());
        else
            this.setViewerSettings();
    }

    ngOnInit(): void {
        this._route.paramMap
            .subscribe(params => {
                this.projectId = parseInt(Object.throwIfUndefined(params.get("projectId")));
                this.getProjectFiles(this.projectId);
            });
    }

    private getProjectFiles(projectId: number) {
        this._client.getFiles(projectId).subscribe(
            data => {
                if (data) {
                    this.companyHasLogo = data.companyHasLogo;
                    this.projectRole = data.projectRole;

                    const num = (data.items) ? data.items.length : 0;
                    if (num > 0)
                        this.gotFiles(data.items);
                }
            },
            error => console.log(error)
        );
    }

    get baseRequestUri(): string {
        return this._location.prepareExternalUrl(`api/${this._client.baseRequestUri}`);
    }

    private file;
    setFile(event) {
        const files = event.target.files;
        if (!files || files.length < 1) {
            this.file = null;
            return;
        }

        this.file = files[0];
    }

    uploadFile() {
        if (!this.file) {
            return;
        }
        const formData = new FormData();
        formData.append("file", this.file, this.file.name);

        this._client.uploadFile(this.projectId, formData).subscribe(
            data => {
                this.uploadedFile(data);
            },
            error => {
                console.log(`Error uploading file ${this.file.name}: ${error}`);
            });
    }

    deleteFile(id: string) {
        this._client.deleteFile(this.projectId, id).subscribe(
            () => {
                this.deletedFile(id);
            },
            error => {
                console.log(`Error deleting file ${id}: ${error}`);
            });
    }

    is3DFile(filename: string): boolean {
        const ext = FileHelper.getFileExt(filename);
        return this.threeDexts.any(e => e === ext);
    }

    // TODO: More when World Viewer can support others like skp (SketchUp)
    private readonly threeDexts = ["trb"];

    selectLogo() {
        this._client.selectLogo(this.projectId).subscribe(
            () => {
                // TODO: Receive thumbnail changed notification
                console.log("Selected logo");
            },
            error => {
                console.log(`Error selecting logo: ${error}`);
            });
    }

    selectedImage: string;

    selectImage() {
        this._client.selectImage(this.projectId, this.selectedImage).subscribe(
            () => {
                // TODO: Receive thumbnail changed notification
                console.log("Selected image");
            },
            error => {
                console.log(`Error selecting image: ${error}`);
            });
    }

    showViewer = false;
    @ViewChild(BimViewerComponent, { static: false }) bimViewer: BimViewerComponent;
    private bimCache: { [fileId: string]: string } = { }

    viewFile(fileId: string) {
        this.showViewer = true;

        if (this.bimCache.hasOwnProperty(fileId)) {
            // Give it a bit time
            // TODO: Event for component is ready
            setTimeout(() => this.bimViewer.load(this.bimCache[fileId]), 250);
            return;
        }

        // It treats URL as unknown model type since it uses file extension to choose plugin
        // For now, need to download file and store it on server like second URL but w/ temp file name of .trb
        //const url = //'https://localhost:44321/api/estimating/projects/1/file?fileId=t0U8pse7Z00';
        //    "https://localhost:44321/assets/Full_structural.trb";
        // Temp solution before viewer can accept file API with name and MIME type
        // TODO: Remove when available
        this._client.getStaticUrl(this.projectId, fileId).subscribe(
            data => {
                const url = this._location.prepareExternalUrl(`assets/${data.name}`);
                this.bimCache[fileId] = url;
                this.bimViewer.load(url);
            },
            e => {
                console.log(`Failed to get URL:`);
                console.log(e);
                this.showViewer = false;
                return;
            });
    }

    closeViewer() {
        this.showViewer = false;
    }

    popupFile(fileId: string) {
        try {
            // TODO: window include location bar and others?
            this._window.open(this._location.prepareExternalUrl(`projects/${this.projectId}/viewer3d/${fileId}`));
        } catch (ex) {
            // TODO: FIX! Handle exception
            console.log("Javascript Error (popupFile)\r" + ex);
        }
    }

    // Shortcut
    private viewerSettings: ViewerSettings;
    private setViewerSettings() {
        this.viewerSettings = this._settingsManager.getOrCreate<ViewerSettings>(ViewerSettings.name);
    }

    get embedViewer3D() {
        return this.viewerSettings.embedViewer3D;
    }
}
