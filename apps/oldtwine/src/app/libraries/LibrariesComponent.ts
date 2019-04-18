import { Component, Input } from "@angular/core";
import { Router } from "@angular/router";

@Component({
	selector: 'libraries',
	templateUrl: './LibrariesComponent.html',
	styleUrls: [
		"./LibrariesComponent.css",
		"../estimating/ProjectButtonsComponent.css",
        "../estimating/ConnectFolderComponent.css"
	]
})
export class LibrariesComponent {
	@Input() NomenTitle: string;

    libraryTypes = [
        { type: "cost", name: "Cost Libraries" },
        { type: "labor",name: "Labor Rate Libraries" },
        { type: "equipment",name: "Equipment Rate Libraries" },
        { type: "markup",name: "Markup Libraries" },
        { type: "supplier",name: "Supplier Libraries" },
        { type: "subcontractor",name: "Subcontractor Libraries" }];

	constructor(
		private readonly router: Router
    ) {
    }

	viewLibraries(libraryType) {
        let url = '/libraries/' + libraryType.type;
		this.router.navigate([url]);
    }
    get gridContainerHeight(): string {
        return window.document.body.clientHeight - 135 + "px";
    }

}
