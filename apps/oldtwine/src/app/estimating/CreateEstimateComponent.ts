import { Component, OnInit } from "@angular/core"
import { HttpClient, HttpRequest, HttpEventType, HttpResponse } from '@angular/common/http';
import { Location } from "@angular/common"
import { ActivatedRoute, Router } from "@angular/router"
import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { EstimateDto } from "./dto/Estimate"
import { DateTime } from "wijmo/wijmo";

@Component({
    selector: "create-estimate",
    templateUrl: "./CreateEstimateComponent.html",
    styleUrls: [
        "./CreateEstimateComponent.css"
    ]
})
export class CreateEstimateComponent implements OnInit {
    nomenclature = {
        title: "Create an Estimate",
        subTitle: "Create an estimate from:",
        blank: "Blank Estimate",
        template: "Template",
        model: "Cost Model",
        previous: "Previous Estimate"
    }

    constructor(
        private readonly http: HttpClient,
        private readonly location: Location,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly client: EstimateServiceClient) {
    }

    ngOnInit(): void {
        this.route.paramMap
            .subscribe(params => {
                // Test may not have it
                // TODO: Mock it?
                if (params.has("projectId"))
                    this.projectId = parseInt(Object.throwIfUndefined(params.get("projectId")));
            });
    }

    creationCompleted(estimate: any) {
        this.router.navigate([`/projects/${this.projectId}/estimates`]);
    }

    creationError(error) {
        // TODO
        console.log(error);
        alert(error);
    }

    cancelClick() {
        this.location.back();
    }

    blankClick() {
        // Just add an blank estimate.
        let estimate = <EstimateDto>{};
        // TODO: Controller handles 0 for default project
        if (this.projectId)
            estimate = <EstimateDto>{ projectId: this.projectId };

        //TEST CREATING A COST LIBRARY THAT DOES NOT BELONG TO A PROJECT
        //estimate.projectId = null;  //should zero mean user's default project, or this "estimate" represents a cost library
        delete(estimate.projectId);
        estimate.isCostLibrary = true;
        let date = new Date();
        let time = date.toTimeString();
        estimate.name = "Blank Cost Library " + time;

        this.client.addEstimate(estimate).subscribe(data => {
                this.creationCompleted(data);
            },
            error => {
                this.creationError(error);
            });
    }

    private _winestFile;
    setWinEstFile(event) {
        let files = event.target.files;
        if (!files || files.length < 1) {
            this._winestFile = null;
            return;
        }

        this._winestFile = files[0];
    }

    public percentDone: string;

    importWinEstClick() {
        if (!this._winestFile) {
            return;
        }
        const formData: FormData = new FormData();
        formData.append("file", this._winestFile, this._winestFile.name);

        /*
        this.client.importWinEstXmlEstimate(formData, this.projectId).subscribe(
            data => {
                this.creationCompleted(data);
            },
            error => {
                this.creationError(error);
            });
        */

        const requestTarget = this.location.prepareExternalUrl(`api/estimating/estimates/winestxml?projectId=${this.projectId}`);

        const req = new HttpRequest('POST', requestTarget, formData, {
            reportProgress: true,
        });

        this.http.request(req).subscribe(
            event => {
                // Via this API, you get access to the raw event stream.
                // Look for upload progress events.
                if (event.type === HttpEventType.UploadProgress && event.total != undefined) {
                    // This is an upload progress event. Compute and show the % done:
                    const percent = Math.round(100 * event.loaded / event.total);
                    if (percent == 100)
                        this.percentDone = `File is ${percent}% uploaded. Please wait while the file is being imported.`;
                    else
                        this.percentDone = `File is ${percent}% uploaded.`;
                    console.log(this.percentDone);
                } else if (event instanceof HttpResponse) {
                    var data = event.body;
                    this.percentDone = 'File is imported!';
                    console.log(this.percentDone);
                    //this.creationCompleted(data);
                }
            },
            error => {
                this.creationError(error);
            });
            
    }

    // 0 is reserved for a user's default project
    private projectId = 0;
}
