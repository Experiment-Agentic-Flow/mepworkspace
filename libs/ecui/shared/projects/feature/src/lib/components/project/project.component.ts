import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectSettingsComponent } from './project-settings/project-settings/project-settings.component';
import {
  ProjectDetails,
  ProjectDto,
  ProjectsFacade,
  ProjectItemTypes,
} from '@hcworkspace/ecui/shared/projects/data-access';
import {
  SidePanelComponent,
  BreadcrumbItem,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

//import { environment } from "apps/ecui/src/environments/environment";
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as WorkspaceAPI from 'trimble-connect-workspace-api';

@Component({
  selector: 'twineworkspace-project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss'],
})
export class ProjectComponent implements OnInit, OnDestroy {
  @ViewChild('sidePanel') sidePanel: SidePanelComponent;
  @ViewChild('projectSettingsPanel') projectSettingsPanel: ProjectSettingsComponent;

  readonly breadcrumbItems: BreadcrumbItem[] = [];
  projectDetails: ProjectDetails;
  get project(): ProjectDto {
    return this.projectDetails?.project;
  }

  private ngUnSubscribe = new Subject();
  showSettings = false;
  projectDetailsLoaded = false;
  projectSettingsDataSaved = false;
  private connectRole: string;
  private accessToken: string;
  private estimatesFolderId: string;
  private readonly translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    authFacade: MepAuthenticateFacade,
    private translation: TranslocoService,
    private projectsFacade: ProjectsFacade,
    private route: ActivatedRoute,
    private readonly router: Router,
    private readonly _snackbarService: SnackbarService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    authFacade.sessionToken$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((data) => {
      this.accessToken = data.accessToken;
    });
  }

  ngOnInit() {
    this.projectsFacade.projectUpdated$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((updatedProject) => {
      if (updatedProject) {
        this.projectDetails.project = updatedProject;
        this.setBreadcrumbs(updatedProject.name);
      }
    });

    this.projectsFacade.getProjectDetails$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((data) => {
      if (data) {
        this.projectDetailsLoaded = true;
        this.projectSettingsDataSaved = false;
        this.projectDetails = data;
        this.connectRole = data.userRole;

        const estFolder = this.projectDetails.items.firstOrDefault((pi) => pi.itemType === ProjectItemTypes.Estimates);
        if (estFolder) {
          this.estimatesFolderId = estFolder.id;
        }

        this.setBreadcrumbs(this.project.name);
        if (this.showSettings) {
          this.showSettingsPanel();
        }
        this.connectTc();
      }
    });

    this.projectsFacade.getProjectDetailsError$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        this.showSnackbar(
          this.translation.translate('projects.project.unableToGetProject'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
        setTimeout(() => {
          this.router.navigate([`/projects`]);
        }, 1200);
      }
    });

    this.route.params.pipe(takeUntil(this.ngUnSubscribe)).subscribe((params) => {
      const prId = params['projectId'];
      this.projectsFacade.selectProject(prId);
      this.projectsFacade.projectDetails(prId);
    });

    // No need to get all projects, just given one returned from projectDetails above. loadALl could be lengthy!
    //this.projectsFacade.loadAll();
  }

  private languageChanged() {
    if (this.project) {
      this.setBreadcrumbs(this.project.name);
    }
  }

  private connectTc() {

    const environment_env = localStorage.getItem('environment_env');
    const environment = environment_env === 'prod' ? 'prod' : 'stage';

    var currentIframe = document.getElementById('explorerIframe') as HTMLIFrameElement;

    currentIframe.src = WorkspaceAPI.getConnectEmbedUrl(environment);
    currentIframe.hidden = false;

    const tokenConfig = {
      accessToken: this.accessToken,
    };
    const projectId = this.project.connectId;
    const folderId = this.estimatesFolderId;
    const explorerConfig = {
      projectId,
      folderId
    };

    WorkspaceAPI.connect(
      currentIframe,
      (event: any, args: any) => {
        console.log('Event log: ', event, args);
        this.onTcEmbed(args);
        
      },
      30000
    ).then(async (API) => {
      await API.embed.setTokens({ ...tokenConfig });
      await API.embed.initFileExplorer({ ...explorerConfig });
      await API.project.setProject(projectId);
    });
  }

  onTcEmbed(me: MessageEvent) {
    if (me.data.action === 'TC_FOLDER_ITEM_CLICKED' && me.data.data.items.length > 0) {
      // items[0] is string in table mode but object (ConnectFolder) in grid mode
      const item = me.data.data.items[0];
      if (
        (typeof item === 'string' && item === this.estimatesFolderId) ||
        (typeof item === 'object' && item.id === this.estimatesFolderId)
      ) {
        // timeout to avoid ngZone problem
        setTimeout(() => this.router.navigate([`${this.router.url}/estimates`]), 250);
      }
    }
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
    this.projectsFacade.clearProject();
  }

  private setBreadcrumbs(projectName: string) {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('projects.project.breadcrumbTitle'), '/projects')
    );
    this.breadcrumbItems.push(BreadcrumbItem.createClickItem(projectName, this.project));
  }

  openSettings() {
    //project inventory settings panel open
    if (this.sidePanel) {
      this.showSettings = true;
      this.sidePanel.show();
      this.projectSettingsPanel.loadProjectSettingsData(this.project, this.projectDetails.project.id, this.connectRole);
    }
  }

  projectNameChanged(name: string) {
    this.setBreadcrumbs(name);
  }

  projectSettingsSaved(value: boolean) {
    this.projectSettingsDataSaved = value;
  }

  onCloseSettings() {
    this.showSettings = false;
    if (this.sidePanel) this.sidePanel.isVisible = false;

    if (!this.projectSettingsDataSaved) {
      this.projectSettingsDataSaved = false;
    }
  }

  // public for UT coverage
  public showSettingsPanel() {
    this.showSettings = false;
    if (this.sidePanel) {
      this.sidePanel.show();
      this.projectSettingsPanel.loadProjectSettingsData(this.project, this.projectDetails.project.id, this.connectRole);
      this.showSettings = true;
    }
  }

  // Snackbar stuff
  public showSnackbar(messageId: string, actionType: SnackbarEntryActionType, messageType: SnackbarEntryMessageType) {
    this._snackbarService.show('Get Project', messageType, messageId, actionType);
  }
}
