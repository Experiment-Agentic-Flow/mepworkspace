import { Component, Input } from "@angular/core"
import { ProjectCreationLogic } from "./ProjectCreationLogic"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"

@Component({
    selector: 'project-attribute',
    templateUrl: './ProjectAttributeComponent.html',
    styleUrls: [
        "./ProjectAttributeComponent.css"
    ]
})
export class ProjectAttributeComponent {
    @Input() projectLogic: ProjectCreationLogic;
    get project() { return this.projectLogic.project; }

    constructor(private readonly projectClient: ProjectServiceClient,
        public readonly dateTimeFormats: DateTimeFormats) { }

    onNameFocusOut(event: FocusEvent) {
        if (this.projectLogic.project && this.projectLogic.name.hasValue && !this.projectLogic.name.hasError) {
            this.projectClient.update(Object.throwIfUndefined(this.projectLogic.project.id), { name: this.projectLogic.name.value }).subscribe(
                () => { },
                error => this.projectClient.logError(`Error updating project ${this.projectLogic.project.id}`, error)
            );
        }
    }
}
