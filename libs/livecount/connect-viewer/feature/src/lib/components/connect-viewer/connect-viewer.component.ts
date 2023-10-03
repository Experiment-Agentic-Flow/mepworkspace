import { Component, Inject, OnInit } from '@angular/core';
import { ConnectViewerStateService } from '../../application-services/connect-viewer-state.service';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { ConnectViewerConfig } from '../../config/connect-viewer.config';
import { Subject, combineLatest } from 'rxjs';
import { connect, getConnectEmbedUrl } from 'trimble-connect-workspace-api';
export const workspaceAPI = {
  connect: connect,
  getConnectEmbedUrl: getConnectEmbedUrl,
};
@Component({
  selector: 'connect-viewer',
  templateUrl: './connect-viewer.component.html',
  styleUrls: ['./connect-viewer.component.scss'],
})
export class ConnectViewerComponent implements OnInit {
  public connectToken: string;
  public projectId: string;
  public modelId: string;
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private stateService: ConnectViewerStateService,
    @Inject(ConnectViewerConfig) private connectViewerConfig: ConnectViewerConfig
  ) {}

  ngOnInit(): void {
    this.stateService.selectedModelConnectFileId$
      .pipe(
        filter((modelConnectFileId) => !!modelConnectFileId),
        withLatestFrom(
          this.stateService.accessToken$,
          this.stateService.selectedProjectId$,
        ),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([modelConnectFileId, token, projectId]) => {
        this.projectId = projectId;
        this.connectToken = token;
        this.modelId = modelConnectFileId;
        this.connectViewer();
      });
  }

  async connectViewer() {
    const connectEnvironment = this.connectViewerConfig.trimbleConnectEnvironment as ConnectEnvironment;
    const currentIframe = document.getElementById('connect-viewer') as HTMLIFrameElement;
    currentIframe.src = workspaceAPI.getConnectEmbedUrl(connectEnvironment);
    currentIframe.hidden = false;
    await workspaceAPI
      .connect(currentIframe, (event, args) => {})
      .then(async (API) => {
        await API.embed.setTokens({ accessToken: this.connectToken });
        await API.embed.init3DViewer({ projectId: this.projectId, modelId: this.modelId });
        await API.ui.setUI({ name: 'DetailsPanel.ToDos', state: 'hidden' });
        await API.ui.setUI({ name: 'DetailsPanel.Clashes', state: 'hidden' });
      });
  }
}
type ConnectEnvironment = 'int' | 'qa' | 'stage' | 'prod';
