import { Component, OnInit } from "@angular/core"
import { Location } from "@angular/common"
import { ActivatedRoute } from "@angular/router"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { FileContainer } from "./FileContainer"
import { FileHelper } from "../../common/utilities/FileHelper"

@Component({
    selector: 'project-setting',
    templateUrl: './ProjectSettingComponent.html',
    styleUrls: [
        "./ProjectSettingComponent.css"
    ]
})
export class ProjectSettingComponent extends FileContainer implements OnInit {
    companyHasLogo: boolean;
    projectRole: string;
    projectId: number;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly location: Location,
        private readonly client: ProjectServiceClient) {
        super();
    }

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            if (params.has("projectId")) {
                this.projectId = parseInt(this.route.snapshot.params["projectId"]);
                this.getProjectFiles(this.projectId);
            }
        });
    }

    private getProjectFiles(projectId: number) {
        this.client.getFiles(projectId).subscribe(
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

    selectLogo() {
        this.client.selectLogo(this.projectId).subscribe(
            () => this.reloadImage(),
            error => this.client.logError("Error selecting logo", error));
    }

    get baseRequestUri(): string {
        return this.location.prepareExternalUrl(`${this.client.api}/${this.client.baseRequestUri}`);
    }

    selectedImage: string;

    selectImage() {
        this.client.selectImage(this.projectId, this.selectedImage).subscribe(
            () => this.reloadImage(),
            error => this.client.logError("Error selecting image", error));
    }

    private reloadImage() {
        // https://stackoverflow.com/questions/1077041/refresh-image-with-a-new-one-at-the-same-url
        const imageObject = document.getElementById("logo") as HTMLImageElement;
        imageObject.src = `${this.baseRequestUri}/${this.projectId}/thumbnail?` + (new Date()).getTime();
        // TODO: Receive thumbnail changed notification
    }

    private file;
    setFile(event) {
        const files = event.target.files;
        if (!files || files.length < 1) {
            this.file = null;
            return;
        }

        const file = files[0];
        if (FileHelper.isImageFile(file.name))
            this.file = file;
    }

    uploadFile() {
        if (!this.file) {
            return;
        }
        const formData = new FormData();
        formData.append("file", this.file, this.file.name);

        this.client.uploadFile(this.projectId, formData).subscribe(
            data => {
                this.uploadedFile(data);
            },
            error => {
                console.log(`Error uploading file ${this.file.name}: ${error}`);
            });
    }
}
