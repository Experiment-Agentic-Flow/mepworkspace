import { effect, Injectable } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import {
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { select, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { DefaultLayersProvider } from '../config/default-layers-provider';
import * as LayersActions from './layers.actions';
import * as fromLayers from './layers.reducer';
import { layersQuery } from './layers.selectors';

@Injectable({ providedIn: 'root' })
export class LayersFacade {
  activeForestId$ = this.store.pipe(select(layersQuery.getCurrentForestId));
  activeTreeId$ = this.store.pipe(select(layersQuery.getCurrentTreeId));
  activeLayers$ = this.store.pipe(select(layersQuery.getActiveLayers));
  layers$ = this.store.pipe(select(layersQuery.getAllSortedLayers));
  isCreateOrEditLayerPopupVisible$ = this.store.select(layersQuery.isCreateOrEditLayerPopupVisible);
  isManageLayersVisible = this.store.selectSignal(layersQuery.isManageLayersVisible);
  isManageLayersVisible$ = toObservable(this.isManageLayersVisible);
  isLayerSaveInProgress$ = this.store.select(layersQuery.isLayerSaveInProgress);
  isBusy$ = this.store.select(layersQuery.isBusy);
  IsDisableDeleteOrEdit$ = this.store.select(layersQuery.IsDisableDeleteOrEdit);
  selectedLayerId$ = this.store.select(layersQuery.getSelectedLayerId);
  activeLayer$ = this.store.select(layersQuery.getActiveLayer);

  activeLayerId$ = this.store.select(layersQuery.getActiveLayerId);
  activeLayerId = toSignal(this.activeLayerId$);

  layerTemplates$ = this.store.select(layersQuery.getLayerTemplates);
  isLayerTemplateSaveInProgress$ = this.store.select(layersQuery.getIsLayerTemplateSaveInProgress);
  isSaveTemplateDialogOpen$ = this.store.select(layersQuery.getIsSaveTemplateDialogOpen);
  layerTemplatesForestId$ = this.store.select(layersQuery.getLayerTemplatesForestId);
  isImportLayerTemplatePopupVisible$ = this.store.select(layersQuery.isImportLayerTemplatePopupVisible);

  constructor(
    private store: Store<fromLayers.LayersPartialState>,
    private licenseApi: LicenseApi,
    private applicationSettingsApi: ApplicationSettingsApi,
    private defaultLayersProvider: DefaultLayersProvider,
    private annotationStylesApi: AnnotationStylesApi
  ) {
    effect(
      async () => {
        const licenseAccountId = this.licenseApi.licenseAccountId();
        const region = this.applicationSettingsApi.region();
        const companyStyles = this.annotationStylesApi.companyStyles();
        if (!(licenseAccountId && region && companyStyles.length > 0)) {
          return;
        }

        const layerTemplates = (await firstValueFrom(this.layerTemplates$)) || [];
        if (layerTemplates.length > 0) {
          return;
        }

        const isLayerTemplateSaveInProgress = await firstValueFrom(this.isLayerTemplateSaveInProgress$);
        if (isLayerTemplateSaveInProgress) {
          return;
        }

        const defaultLayerTemplates = this.defaultLayersProvider.getDefaultLayerTemplatesByRegion(region);

        const everyDefaultStyleExists = defaultLayerTemplates.every((template) =>
          template.layers.every((layer) => companyStyles.some((style) => style.name === layer.nodeName))
        );
        if (!everyDefaultStyleExists) {
          return;
        }

        const layerTemplatesWithMappedStyles = this.mapStyleIdsToLayers(companyStyles, defaultLayerTemplates);

        layerTemplatesWithMappedStyles.forEach((layerTemplate) => {
          this.store.dispatch(LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplate }));
        });
      },
      { allowSignalWrites: true }
    );
  }

  createLayer(layerName: string, styleId: string) {
    this.store.dispatch(LayersActions.addLayerNode({ layerName, styleId }));
  }

  editLayer(layerId: string, layerName: string, styleId: string) {
    this.store.dispatch(LayersActions.editLayerNode({ layerId, layerName, styleId }));
  }

  setLayerStyle(layerName: string, layerId: string, styleId: string) {
    this.store.dispatch(LayersActions.setLayerStyle({ layerName, layerId, styleId }));
  }

  resetActiveLayer() {
    this.store.dispatch(LayersActions.resetActiveLayer());
  }

  toggleCreateLayerDialog(toggleDialog: boolean) {
    this.store.dispatch(LayersActions.toggleCreateLayerDialog({ state: toggleDialog }));
  }

  toggleManageLayerSlider = (toggleSlider: boolean) =>
    this.store.dispatch(LayersActions.toggleManageLayerSlider({ state: toggleSlider }));

  setSelectedLayer(layerId: string) {
    this.store.dispatch(LayersActions.setSelectedLayer({ layerId }));
  }

  clearSelectedLayer() {
    this.store.dispatch(LayersActions.clearSelectelayer());
  }

  deleteLayer() {
    this.store.dispatch(LayersActions.deleteLayer());
  }

  setActiveLayer(layerId: string) {
    this.store.dispatch(LayersActions.setActiveLayer({ layerId }));
  }

  toggleSaveLayerTemplateDialog() {
    this.store.dispatch(LayersActions.toggleSaveLayerTemplateDialog());
  }

  createLayerTemplate(layerTemplateToCreate: LayerTemplateToCreate) {
    this.store.dispatch(LayersActions.createLayerTemplate({ layerTemplateToCreate }));
  }

  updateLayerTemplate(layerTemplateToUpdate: LayerTemplateToUpdate) {
    this.store.dispatch(LayersActions.updateLayerTemplate({ layerTemplateToUpdate }));
  }

  loadLayerTemplateLayerNodes(layerTemplateId: string) {
    this.store.dispatch(LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }));
  }

  deleteLayerTemplate(layerTemplateId: string) {
    this.store.dispatch(LayersActions.deleteLayerTemplate({ layerTemplateId }));
  }

  toggleImportLayerTemplateDialog() {
    this.store.dispatch(LayersActions.toggleImportLayerTemplateDialog());
  }

  importLayersFromLayerTemplate(layersToImport: LayerToImport[]) {
    this.store.dispatch(LayersActions.importLayersFromLayerTemplate({ layersToImport }));
  }

  private mapStyleIdsToLayers(
    companyStyles: Style[],
    defaultLayerTemplatesByRegion: LayerTemplateToCreate[]
  ): LayerTemplateToCreate[] {
    return defaultLayerTemplatesByRegion.map((template) => ({
      ...template,
      layers: template.layers.map((layerNode) => {
        const style = companyStyles.find((style) => style.name === layerNode.nodeName);
        return style
          ? {
              ...layerNode,
              metadata: {
                ...layerNode.metadata,
                styleReferenceId: style.id,
              },
            }
          : layerNode;
      }),
    }));
  }
}
