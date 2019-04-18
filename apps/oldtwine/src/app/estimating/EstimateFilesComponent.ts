import { Component, OnInit } from "@angular/core"
import { Location } from "@angular/common"
import { ActivatedRoute } from "@angular/router"
import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { FileContainer } from "./FileContainer"

@Component({
    selector: "estimate-files",
    templateUrl: "./EstimateFilesComponent.html"
})
export class EstimateFilesComponent extends FileContainer implements OnInit {
    companyHasLogo: boolean;
    projectHasThumbnail: boolean;
    estimateId: number;

    constructor(
        private readonly _client: EstimateServiceClient,
        private readonly _route: ActivatedRoute,
        private readonly _location: Location) {
        super();
    }

    ngOnInit(): void {
        this._route.paramMap
            .subscribe(params => {
                this.estimateId = parseInt(Object.throwIfUndefined(params.get("estimateId")));
                this.getEstimateFiles(this.estimateId);
            });
    }

    get baseRequestUri(): string {
        return this._location.prepareExternalUrl(`api/${this._client.baseRequestUri}`);
    }

    private getEstimateFiles(estimateId: number) {
        this._client.getFiles(estimateId).subscribe(
            data => {
                if (data) {
                    this.companyHasLogo = data.companyHasLogo;
                    this.projectHasThumbnail = data.projectHasThumbnail;

                    const num = (data.items) ? data.items.length : 0;
                    if (num > 0)
                        this.gotFiles(data.items);
                }
            },
            error => console.log(error)
        );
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

        this._client.uploadFile(this.estimateId, formData).subscribe(
            data => {
                this.uploadedFile(data);
            },
            error => {
                console.log(`Error uploading file ${this.file.name}: ${error}`);
            });
    }

    deleteFile(id: string) {
        this._client.deleteFile(this.estimateId, id).subscribe(
            data => {
                this.deletedFile(id);
            },
            error => {
                console.log(`Error deleting file ${id}: ${error}`);
            });
    }

    selectLogo(isLogo: boolean) {
        this._client.selectLogo(this.estimateId, isLogo).subscribe(
            data => {
                console.log("Selected logo");
            },
            error => {
                console.log(`Error selecting logo: ${error}`);
            });
    }

    selectedImage: string;

    selectImage() {
        this._client.selectImage(this.estimateId, this.selectedImage).subscribe(
            data => {
                console.log("Selected image");
            },
            error => {
                console.log(`Error selecting image: ${error}`);
            });
    }
}