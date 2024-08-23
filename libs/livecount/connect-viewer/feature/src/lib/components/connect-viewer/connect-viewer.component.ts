import { Component, Inject, OnInit } from '@angular/core';
import { ConnectViewerStateService } from '../../application-services/connect-viewer-state.service';
import { takeUntil, withLatestFrom } from 'rxjs/operators';
import { ConnectViewerConfig } from '../../config/connect-viewer.config';
import { Subject, combineLatest } from 'rxjs';
import { connect, getConnectEmbedUrl } from 'trimble-connect-workspace-api';
import { highlight3DObjectsIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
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
  public wsApi: any;

  private readonly unsubscribe = new Subject<void>();
  Objects3DToHighlight: highlight3DObjectsIdentifier;
  constructor(
    private stateService: ConnectViewerStateService,
    @Inject(ConnectViewerConfig) private connectViewerConfig: ConnectViewerConfig
  ) {}

  ngOnInit(): void {
    combineLatest([this.stateService.selectedConnectFileId$, this.stateService.allModels$])
      .pipe(
        withLatestFrom(
          this.stateService.accessToken$,
          this.stateService.selectedProjectId$,          
          this.stateService.selectedEstimateId$,
        ),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([[modelConnectFileId, allModels], token, projectId,  selectedEstimateId]) => {
        this.projectId = projectId;
        this.connectToken = token;
        //to prevent loading incorrect model when opening quantity takeoff page without loading models list;
        const selectedModelIndex = allModels.findIndex(
          (model) => model.estimateId === selectedEstimateId && model.connectFileId === modelConnectFileId
        );
        this.modelId = selectedModelIndex === -1 ? undefined : modelConnectFileId;
        if (!this.wsApi) {
          this.connectViewer();
        } 
      });

    this.stateService.Objects3DToHighlight$
      .pipe(
        takeUntil(this.unsubscribe)
      )
      .subscribe((objects3DToBeHighlighted) => {
        this.Objects3DToHighlight=objects3DToBeHighlighted;
        if (this.wsApi) {
          this.highlight3DElement();
        }
      });
  }

  async connectViewer() {    
    const connectEnvironment = this.connectViewerConfig.trimbleConnectEnvironment as ConnectEnvironment;
    const currentIframe = document.getElementById('connect-viewer') as HTMLIFrameElement;
    if (currentIframe) {      
      currentIframe.src = workspaceAPI.getConnectEmbedUrl(connectEnvironment);
      currentIframe.hidden = false;
      await workspaceAPI
        .connect(currentIframe, (event, args) => {})
        .then(async (API) => {
          this.wsApi = API;
          await API.embed.setTokens({ accessToken: this.connectToken });
          //print projectId and modelId to console
          await API.embed.init3DViewer({ projectId: this.projectId, modelId: this.modelId });
          await API.ui.setUI({ name: 'DetailsPanel.ToDos', state: 'hidden' });
          await API.ui.setUI({ name: 'DetailsPanel.Clashes', state: 'hidden' });
        });
    }
  }
  async highlight3DElement() {
    if(this.Objects3DToHighlight?.referenceId === null) return;
    await this.wsApi.viewer.setSelection(
      {
        modelObjectIds: [
          {
            modelId: this.Objects3DToHighlight?.referenceId || this.modelId,
            objectRuntimeIds: this.Objects3DToHighlight?.modelIndices || [],
          },
        ],
      },
      'set'
    );
  }
}
type ConnectEnvironment = 'int' | 'qa' | 'stage' | 'prod';
