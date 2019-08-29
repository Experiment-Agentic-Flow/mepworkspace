import { Component, AfterViewInit, ViewChild, ElementRef } from "@angular/core"

@Component({
    selector: "bim-viewer",
    templateUrl: "./BimViewerComponent.html"
})
export class BimViewerComponent implements AfterViewInit {
    @ViewChild("viewer", { static: true }) viewer: ElementRef;

    ngAfterViewInit() {
        if (this.viewer == null)
            throw "Missing webgl-viewer named 'viewer'";
    }

    load(url: string) {
        console.log(`Loading model from ${url}`);
        this.viewer.nativeElement.load(url)
            .then(() => {
                    console.log(`Model loaded`);
                    //console.log(viewer.api);
                },
                e => {
                    console.log(`Load failed: ${e}`);
                });
    }
}