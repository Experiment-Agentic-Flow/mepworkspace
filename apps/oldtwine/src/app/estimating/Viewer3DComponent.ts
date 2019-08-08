import { Component, OnInit, ViewChild } from "@angular/core"
import { Location } from "@angular/common"
import { ActivatedRoute } from "@angular/router"
import { BimViewerComponent } from "./bim/BimViewerComponent"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"

// Component for world viewer
@Component({
    selector: "viewer3d",
    templateUrl: "./Viewer3DComponent.html"
})
export class Viewer3DComponent implements OnInit {
    @ViewChild(BimViewerComponent, { static: true }) bimViewer: BimViewerComponent;

    constructor(private readonly client: ProjectServiceClient,
        private readonly route: ActivatedRoute,
        private readonly location: Location) {
    }

    ngOnInit(): void {
        this.route.paramMap
            .subscribe(params => {
                const projectId = parseInt(Object.throwIfUndefined(params.get("projectId")));
                const fileId = Object.throwIfUndefined(params.get("fileId"));

                // /projects/{{this.projectId}}/viewer3d?fileId={{file.id}}
                // Temp solution before viewer can accept file API with name and MIME type
                // TODO: Remove when available
                this.client.getStaticUrl(projectId, fileId).subscribe(
                    data => {
                        const url = this.location.prepareExternalUrl(`assets/${data.name}`);
                        this.bimViewer.load(url);
                    },
                    e => {
                        console.log(`Failed to get URL: ${e}`);
                    });
            });
    }
}