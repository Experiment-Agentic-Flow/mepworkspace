import { computed, effect, Injectable, Injector } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import {
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { select, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { DefaultLayersProvider } from '../config/default-layers-provider';
import * as LayersActions from './layers.actions';
import * as fromLayers from './layers.reducer';
import { layersQuery } from './layers.selectors';

const activeLayerName_settingsKey = 'activeLayerName';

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
  selectedLayerId = toSignal(this.selectedLayerId$);
  activeLayer$ = this.store.select(layersQuery.getActiveLayer);

  activeLayerId$ = this.store.select(layersQuery.getActiveLayerId);
  activeLayerId = toSignal(this.activeLayerId$);

  private readonly activeLayerName = this.store.selectSignal(layersQuery.getActiveLayerName);

  private readonly activeLayerNameSetting = computed(
    () => this.userSettingsApi.userSettings()[activeLayerName_settingsKey]
  );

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
    private injector: Injector,
    private userSettingsApi: UserSettingsApi,
    private annotationStylesApi: AnnotationStylesApi
  ) {
    this.createDefaultLayerTemplates();
    this.syncActiveLayerNameWithUserSettings();
  }

  private createDefaultLayerTemplates() {
    effect(async () => {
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

      defaultLayerTemplates.forEach((template) => {
        const layerTemplateToCreate = {
          ...template,
          layers: template.layers.map((layer) => {
            const style = companyStyles.find((style) => style.name === layer.nodeName);
            return {
              ...layer,
              metadata: {
                ...layer.metadata,
                styleReferenceId: style.id,
              },
            };
          }),
        };

        this.store.dispatch(LayersActions.createLayerTemplate({ layerTemplateToCreate }));
      });
    });
  }

  private async syncActiveLayerNameWithUserSettings() {
    await this.userSettingsApi.loadedPromise;

    const initialUserSettings = this.userSettingsApi.userSettings();
    if (activeLayerName_settingsKey in initialUserSettings) {
      const layerName = initialUserSettings[activeLayerName_settingsKey] as string;
      this.setActiveLayerName(layerName);
    }

    effect(
      () => {
        if (this.activeLayerName() !== this.activeLayerNameSetting()) {
          this.userSettingsApi.updateUserSettings(activeLayerName_settingsKey, this.activeLayerName());
        }
      },
      { injector: this.injector }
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

  toggleCreateLayerDialog(toggleDialog: boolean) {
    this.store.dispatch(LayersActions.toggleCreateLayerDialog({ state: toggleDialog }));
  }

  toggleManageLayerSlider(toggleSlider: boolean) {
    this.store.dispatch(LayersActions.toggleManageLayerSlider({ state: toggleSlider }));
  }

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

  private setActiveLayerName(layerName: string) {
    this.store.dispatch(LayersActions.setActiveLayerName({ layerName }));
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
}
