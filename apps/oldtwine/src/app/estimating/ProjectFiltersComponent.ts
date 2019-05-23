import { Component, Input } from "@angular/core"
import { ProjectDto } from "./dto/Project"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ItemModifiedBy } from "./ProjectComponent"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

class FilterItem {
    value: string;
    text: string;
    checked = false;
}

class SearchInput {
    types = "";
    // IDs of modified by (Person)
    modifiedBy: string;
    dateModified: string;
}

// TODO: Generalize if sharing w/ non-project
@Component({
    selector: "project-filters",
    templateUrl: "./ProjectFiltersComponent.html",
    styleUrls: [
        "./ProjectFiltersComponent.css"
    ]
})
export class ProjectFiltersComponent {
    @Input()
    project: ProjectDto;

    // Copy Person who modified child items of project's folder w/o traversing the whole doc tree. TC keeps the last person who modifies a folder's content, bubbled up from its decendent.
    // A tree starts from a project's root folder, then its child folders, and then their children.
    @Input()
    set itemsModifiedBy(items: ItemModifiedBy[]) {
        items.forEach(item => {
            const filter = new FilterItem();
            filter.value = item.connectId;
            filter.text = item.fullname;
            this.modifiedByFilter.push(filter);
        });
    }

    constructor(
        private readonly client: ProjectServiceClient) {
    }

    ngOnInit() {
        this.typeFilters = [
            {
                value: "est", text: LocalizationManager.getElementText("Generic_Estimate"), checked: false
            },
            {
                value: "pdf", text: LocalizationManager.getElementText("ProjectFiltersComponent_PdfDocument"), checked: false
            },
            {
                value: "skp", text: LocalizationManager.getElementText("ProjectFiltersComponent_SketchUpModel"), checked: false
            },
            {
                value: "docx", text: LocalizationManager.getElementText("ProjectFiltersComponent_WordDocument"), checked: false
            },
            {
                value: "zip", text: LocalizationManager.getElementText("ProjectFiltersComponent_ZipArchive"), checked: false
            }
        ];

        this.dateModifiedFilters = [
            {
                value: "today", text: LocalizationManager.getElementText("ProjectFiltersComponent_Today"), checked: false
            },
            {
                value: "past7", text: LocalizationManager.getElementText("ProjectFiltersComponent_Past7Days"), checked: false
            },
            {
                value: "past30", text: LocalizationManager.getElementText("ProjectFiltersComponent_Past30Days"), checked: false
            },
            {
                value: "allTime", text: LocalizationManager.getElementText("ProjectFiltersComponent_AllTime"), checked: false
            }
        ];
    }

    typeFilters: FilterItem[];

    // These two depend on above
    modifiedByFilter: FilterItem[] = [];

    dateModifiedFilters: FilterItem[];

    clearFilters() {
        this.typeFilters.forEach(f => f.checked = false);
        this.modifiedByFilter.forEach(f => f.checked = false);
        this.dateModifiedFilters.forEach(f => f.checked = false);

        // TODO: Clear filtered result
    }

    get hasFilters(): boolean {
        if ((this.typeFilters.any(f => f.checked)) ||
            (this.modifiedByFilter.any(m => m.checked)) ||
            (this.dateModifiedFilters.any(d => d.checked))) {

            return true;
        } else {
            return false;
        }
    }

    typeClicked(filter: FilterItem) {
        filter.checked = !filter.checked;
        if (this.hasFilters)
            this.filter();
        else {
            // TODO: Clear filtered result?
        }
    }

    modifiedByClicked(filter: FilterItem) {
        filter.checked = !filter.checked;
        this.filter();
    }

    radioClicked(filter: FilterItem) {
        this.dateModifiedFilters.forEach(dmf => dmf.checked = false);
        filter.checked = true;
        this.filter();
    }

    private filter() {
        // Filter project items on TC side by calling TCC.Search
        // For estimate filter, check if project (root folder or its children) have estimate folders
        // For others, check if project has files w/ given extensions (pdf/skp/docx/zip)
        // TODO:
        // 1. Hide grid and display filter results. See TC for example
        // 2. Communication w/ others
        const input = new SearchInput();

        this.typeFilters.forEach(filter => {
            if (filter.checked) {
                if (input.types.length > 0)
                    input.types += " ";
                input.types += filter.value;
            }
        });

        // TODO: Do this on client side. Once entries are returned from server, update the list for those modified folder content.
        // To support this, server needs to return modified by w/ an entity.
        if (this.modifiedByFilter.any(filter => filter.checked)) {
            input.modifiedBy = "";
            this.modifiedByFilter.forEach(filter => {
                if (filter.checked) {
                    if (input.modifiedBy.length > 0)
                        input.modifiedBy += " ";
                    input.modifiedBy += filter.value;
                }
            });
        }

        const dateModifed = this.dateModifiedFilters.firstOrDefault(dmf => dmf.checked);
        if (dateModifed)
            input.dateModified = dateModifed.value;

        this.client.search(Object.throwIfUndefined(this.project.id), input).subscribe(
            data => {
                console.log(`TODO: Display ${data.length} search results`);
                data.forEach(sr => {
                    console.log(`${sr.type}, id=${sr.details.id}, name=${sr.details.name}, path=`);
                    console.log(sr.details.path);
                });
            },
            error => this.client.logError("Error searching", error)
        );
    }
}
