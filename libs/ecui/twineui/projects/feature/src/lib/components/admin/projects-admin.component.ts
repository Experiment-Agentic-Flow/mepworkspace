import { Component } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { forkJoin, Subject } from 'rxjs';
import { 
    BreadcrumbItem,
    SnackbarEntryActionType,
    SnackbarEntryMessageType,
    SnackbarService
} from '@hcworkspace/ecui/ui-common';
import { 
    ProjectService, ProjectDto, ProjectArchitectService, ProjectClientService, ProjectArchitectDto, ProjectClientDto
} from '@hcworkspace/ecui/projects/data-access';
import { ProjectEstimateService } from 'libs/ecui/twineui/estimates/data-access/src/lib/services/project-estimate.service';

@Component({
    selector: 'projects-admin',
    templateUrl: './projects-admin.component.html',
    styleUrls: ['./projects-admin.component.css']
})
export class ProjectsAdminComponent {
    private ngUnSubscribe = new Subject();
    private allProjects: ProjectDto[] = [];
    get projects() { return this.allProjects.filter(pr => !pr.isDeleted); }
    get deletedProjects() { return this.allProjects.filter(pr => pr.isDeleted); }
    architects: {dto: ProjectArchitectDto, count: number}[];
    clients: {dto: ProjectClientDto, count: number}[];
    busy = false;
    readonly breadcrumbItems: BreadcrumbItem[] = [];

    constructor(
        private readonly translation: TranslocoService,
        private readonly projectService: ProjectService,
        private readonly projectEstimateService: ProjectEstimateService,
        private readonly projectArchitectService: ProjectArchitectService,
        private readonly projectClientService: ProjectClientService,
        private readonly snackbarService: SnackbarService
    ) {
    }

    private setBreadcrumbs() {
        this.breadcrumbItems.clear();
        this.breadcrumbItems.push(
          BreadcrumbItem.createRouteItem(this.translation.translate('projects.project.breadcrumbTitle'), '/projects')
        );
        this.breadcrumbItems.push(BreadcrumbItem.createClickItem(this.translation.translate('projects.admin.title'), ''));
    }

    ngOnInit() {
        this.setBreadcrumbs();
        this.busy = true;
        forkJoin([
            this.projectService.get<ProjectDto[]>(),
            this.projectService.getDeleted<ProjectDto[]>(),
            this.projectArchitectService.get<ProjectArchitectDto[]>(),
            this.projectClientService.get<ProjectClientDto[]>()
        ])
        .subscribe(
            ([pr, dl, ar, cl]) => {
                this.allProjects.push(...pr, ...dl);

                this.architects = [];
                ar.forEach(a => this.architects.push({dto: a, count: this.projects.filter(pr => pr.projectArchitectId === a.id).length}));

                this.clients = [];
                cl.forEach(c => this.clients.push({dto: c, count: this.projects.filter(pr => pr.projectClientId === c.id).length}));
                this.busy = false;
            },
            () => {
                this.snackbarService.show("Get Project", SnackbarEntryMessageType.Error, this.translation.translate('projects.project.unableToGetProject'), 
                    SnackbarEntryActionType.None);
                this.busy = false;
            });
    }

    ngOnDestroy() {
        this.ngUnSubscribe.next();
        this.ngUnSubscribe.complete();
    }

    deleteProject(id: string) {
        this.busy = true;
        const deletingProject = this.allProjects.mustFind(pr => pr.id === id);
        setTimeout(async () => {
            await this.projectEstimateService.deleteEstimatesForProject(id);
            this.projectService.delete(id).subscribe(
                () => {
                    this.allProjects.remove(deletingProject);
                    this.busy = false;
                }
            );    
        }, 0);
    }
    deleteArchitect(id: string) {
        this.busy = true;
        this.projectArchitectService.delete(id).subscribe(
            () => {
                const arch = this.architects.mustFind(ar => ar.dto.id === id);
                this.architects.remove(arch);
                this.busy = false;
            }
        );
    }
    deleteClient(id: string) {
        this.busy = true;
        this.projectClientService.delete(id).subscribe(
            () => {
                const client = this.clients.mustFind(cl => cl.dto.id === id);
                this.clients.remove(client);
                this.busy = false;
            }
        );
    }
}