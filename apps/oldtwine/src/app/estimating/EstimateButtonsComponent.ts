import { Component, Input, Output, EventEmitter } from "@angular/core";
import { ProjectDto } from "./dto/Project";
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient";
import { ActivatedRoute, Router } from "@angular/router";
import { Key } from "wijmo/wijmo";
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { DropdownItem } from "../../common/components/BaseDropdown"

@Component({
	selector: 'estimate-buttons',
	templateUrl: './EstimateButtonsComponent.html',
	styleUrls: [
		"./EstimateButtonsComponent.css",
		"./ProjectButtonsComponent.css",
	]
})
export class EstimateButtonsComponent {
	@Input() project: ProjectDto;
	//@Input() NomenTitle: string;
	@Input() projectId: number;

    // 1 item for now, more (like import) in future?
    menuItems: DropdownItem[] = [];

    getElementText = LocalizationManager.getElementText;

	constructor(
		private readonly client: ProjectServiceClient,
		private readonly router: Router
	) { }

    ngOnInit() {
        const item = new DropdownItem(this.getElementText("EstimateButtonsComponent_Estimate"));
        item.action = () => this.router.navigate([`/projects/${this.projectId}/estimates/create`]);
        this.menuItems.push(item);
    }

	navCreateEstimate() {
        let url = `/projects/${this.projectId}/estimates/create`;
		this.router.navigate([url]);
	}

    projectInventoryNavigation() {
        let url = '/projects/' + this.projectId.toString();
		this.router.navigate([url]);
	}

	onProjectInvTabPress(event: KeyboardEvent) {
		if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
			this.projectInventoryNavigation();
		}
	}

	onCreateEstimateTabPress(event: KeyboardEvent) {
		if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
			 this.navCreateEstimate();
		}
    }
}
