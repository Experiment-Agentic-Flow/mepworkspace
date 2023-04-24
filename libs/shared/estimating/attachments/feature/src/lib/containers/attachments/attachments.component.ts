import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { Subject, combineLatest } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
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
export class AttachmentsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private stateService: StateService,
    @Inject(AttachmentsConfig) private attachmentsConfig: AttachmentsConfig
  ) {}

  ngOnInit(): void {
    const connectEnvironment = this.attachmentsConfig.trimbleConnectEnvironment as ConnectEnvironment;

    combineLatest([this.stateService.accessToken$, this.stateService.connectProject$])
      .pipe(
        filter(([_, connectProject]) => Boolean(connectProject)),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([token, connectProject]) => {
        var currentIframe = document.getElementById('explorerIframe') as HTMLIFrameElement;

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
