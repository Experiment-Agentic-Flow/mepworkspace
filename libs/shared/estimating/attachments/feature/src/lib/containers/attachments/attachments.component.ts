import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT, Project } from '@hcworkspace/shared/platform/projects/model';
import { RetryRunner } from '@hcworkspace/shared/utilities/retry-strategy';
import { Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { connect, getConnectEmbedUrl } from 'trimble-connect-workspace-api';
import { AttachmentsConfig } from '../../config/attachments.config';

export const workspaceAPI = {
  connect: connect,
  getConnectEmbedUrl: getConnectEmbedUrl,
};

@Component({
  selector: 'mep-attachments',
  templateUrl: './attachments.component.html',
  styleUrls: ['./attachments.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AttachmentsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('explorerIframe') explorerIframe: ElementRef;

  private readonly unsubscribe = new Subject<void>();
  readonly retryRunner = new RetryRunner('connect to TC Projects', 20, [1000, 1000, 2000, 3000, 5000]);

  estimateRequiresProject$ = this.estimatesApi.selectedEstimate$.pipe(
    map((selectedEstimate) => {
      return Boolean(selectedEstimate && (!selectedEstimate.projectId || selectedEstimate.projectId === NO_PROJECT));
    })
  );

  constructor(
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi,
    private projectsApi: ProjectsApi,
    @Inject(AttachmentsConfig) private attachmentsConfig: AttachmentsConfig
  ) {}

  ngAfterViewInit(): void {
    this.estimateRequiresProject$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateRequiresProject) => {
      if (estimateRequiresProject) {
        return;
      }

      combineLatest([this.authenticateApi.accessToken$, this.projectsApi.selectedProject$])
        .pipe(
          filter(([token, connectProject]) => connectProject !== undefined),
          take(1)
        )
        .subscribe(([token, connectProject]) => {
          const connectEnvironment = this.attachmentsConfig.trimbleConnectEnvironment as ConnectEnvironment;
          this.initializeConnectIframe(connectEnvironment, token, connectProject);
        });
    });
  }

  private initializeConnectIframe(connectEnvironment: ConnectEnvironment, token: string, connectProject: Project) {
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

    return workspaceAPI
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
        this.retryRunner.reset();
      })
      .catch(() => {
        if (connectProject.access === 'NO_ACCESS') {
          this.retryRunner.reset();
          return;
        }
        this.retryRunner.retry(() => {
          this.initializeConnectIframe(connectEnvironment, token, connectProject);
        });
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  messageController = (event: any) => {
    if (event && event.data && event.action) {
      if (event.action === 'file.selected') {
        window.open(event.data[0].link + '&isEmbedded=false', '_blank');
      }
    }
  };
}

type ConnectEnvironment = 'int' | 'qa' | 'stage' | 'prod';
