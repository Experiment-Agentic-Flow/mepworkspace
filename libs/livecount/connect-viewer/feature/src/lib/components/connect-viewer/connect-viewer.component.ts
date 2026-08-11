import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, withLatestFrom, filter } from 'rxjs/operators';
import { connect, getConnectEmbedUrl } from 'trimble-connect-workspace-api';
import { ConnectViewerStateService } from '../../application-services/connect-viewer-state.service';
import { ConnectViewerConfig } from '../../config/connect-viewer.config';
export const workspaceAPI = {
  connect: connect,
  getConnectEmbedUrl: getConnectEmbedUrl,
};
@Component({
  selector: 'connect-viewer',
  templateUrl: './connect-viewer.component.html',
  styleUrls: ['./connect-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConnectViewerComponent implements OnInit {
  public connectToken: string | undefined;
  public projectId: string | undefined;
  public modelId: string | undefined;
  public versionId: string | undefined;
  public wsApi: any;

  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private stateService: ConnectViewerStateService,
    private quantityTakeoffApi: QuantityTakeoffApi,
    @Inject(ConnectViewerConfig) private connectViewerConfig: ConnectViewerConfig
  ) {}

  ngOnInit(): void {
    this.stateService.accessToken$
      .pipe(
        filter((token) => token !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(async (token) => {
        this.connectToken = token;
        if (this.wsApi) {
          await this.wsApi.embed.setTokens({ accessToken: this.connectToken });
        }
      });

    combineLatest([this.stateService.selectedConnectFileId$, this.stateService.selectedProjectId$])
      .pipe(
        withLatestFrom(
          this.stateService.accessToken$,
          this.stateService.selectedEstimateId$,
          this.stateService.allModels$
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([[modelConnectFileId, projectId], token, selectedEstimateId, allModels]) => {
        this.connectToken = token;
        this.projectId = projectId;

        //to prevent loading incorrect model when opening quantity takeoff page without loading models list;
        const selectedModelIndex = allModels.findIndex(
          (model) => model.estimateId === selectedEstimateId && model.activeVersion.connectFileId === modelConnectFileId
        );
        this.modelId = selectedModelIndex === -1 ? undefined : modelConnectFileId;
        this.versionId =
          selectedModelIndex === -1 ? undefined : allModels[selectedModelIndex].activeVersion.connectVersionId;
        if (!this.wsApi) {
          this.connectViewer();
        }
      });

    this.quantityTakeoffApi.objects3DIdentifiers$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((objects3DIdentifiers) => {
        if (this.wsApi) {
          this.highlight3DElement(objects3DIdentifiers);
        }
      });
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next();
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
          await API.embed.init3DViewer({ projectId: this.projectId, modelId: this.modelId, versionId: this.versionId });
          await API.ui.setUI({ name: 'DetailsPanel.ToDos', state: 'hidden' });
          await API.ui.setUI({ name: 'DetailsPanel.Clashes', state: 'hidden' });
        });
    }
  }

  async highlight3DElement(objects3DIdentifiers: Array<Objects3DIdentifier>) {
    const modelObjectIds = objects3DIdentifiers
      .filter((identifier) => identifier.connectFileId != null && identifier.connectFileId === this.modelId)
      .map((identifier) => ({
        modelId: this.modelId,
        objectRuntimeIds: identifier.modelIndices || [],
      }));

    await this.wsApi.viewer.setSelection({ modelObjectIds }, 'set');
  }
}
type ConnectEnvironment = 'int' | 'qa' | 'stage' | 'prod';
