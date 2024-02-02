import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, ViewChild } from '@angular/core';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Subject, combineLatest } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { connect, getConnectEmbedUrl } from 'trimble-connect-workspace-api';
import { StateService } from '../../application-services/state.service';
import { AttachmentsConfig } from '../../config/attachments.config';

export const workspaceAPI = {
  connect: connect,
  getConnectEmbedUrl: getConnectEmbedUrl,
};

@Component({
  selector: 'mep-attachments',
  templateUrl: './attachments.component.html',
  styleUrls: ['./attachments.component.scss'],
})
export class AttachmentsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('explorerIframe') explorerIframe: ElementRef;

  private readonly unsubscribe = new Subject<void>();
  projectIsSet$ = this.stateService.connectProject$.pipe(
    map((connectProject) => Boolean(connectProject?.id && connectProject.id !== NO_PROJECT))
  );

  constructor(
    private stateService: StateService,
    @Inject(AttachmentsConfig) private attachmentsConfig: AttachmentsConfig
  ) {}

  ngAfterViewInit(): void {
    this.projectIsSet$.pipe(takeUntil(this.unsubscribe)).subscribe((isSet) => {
      if (!isSet) {
        return;
      }

      combineLatest([this.stateService.accessToken$, this.stateService.connectProject$])
        .pipe(take(1))
        .subscribe(([token, connectProject]) => {
          const connectEnvironment = this.attachmentsConfig.trimbleConnectEnvironment as ConnectEnvironment;
          this.initializeConnectIframe(connectEnvironment, token, connectProject);
        });
    });
  }

  private initializeConnectIframe(
    connectEnvironment: ConnectEnvironment,
    token: string,
    connectProject: ProjectResponse
  ) {
    var currentIframe = this.explorerIframe.nativeElement as HTMLIFrameElement;

    currentIframe.src = workspaceAPI.getConnectEmbedUrl(connectEnvironment);
    currentIframe.hidden = false;

    const tokenConfig = {
      accessToken: token,
    };

    const projectId = connectProject.id;
    const folderId = connectProject.rootId;
    const explorerConfig = {
      projectId,
      folderId,
    };

    workspaceAPI
      .connect(
        currentIframe,
        (_event: any, args: any): void => {
          this.messageController(args);
        },
        30000
      )
      .then(async (API) => {
        await API.embed.setTokens({ ...tokenConfig });
        await API.embed.initFileExplorer({ ...explorerConfig });
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  messageController = (event: any) => {
    if (event && event.data && event.action) {
      if (event.action === 'file.selected') {
        window.open(event.data[0].link, '_blank');
      }
    }
  };
}

type ConnectEnvironment = 'int' | 'qa' | 'stage' | 'prod';
