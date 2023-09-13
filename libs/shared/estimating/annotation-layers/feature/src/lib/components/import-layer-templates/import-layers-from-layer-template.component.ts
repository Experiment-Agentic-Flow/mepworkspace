import { Component, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerMetadata, LayerTemplate, LayerToImport } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { Subject } from 'rxjs';
import { skip, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-import-layers-from-layer-template',
  templateUrl: './import-layers-from-layer-template.component.html',
  styleUrls: ['./import-layers-from-layer-template.component.scss'],
})
export class ImportLayersFromLayerTemplateComponent implements OnDestroy {
  layersTemplates: LayerTemplate[];
  selectedLayerTemplate: LayerTemplate = null;
  unsubscribe$ = new Subject();

  constructor(private layersFacade: LayersFacade, private stateService: StateService) {
    this.layersFacade.layerTemplates$
      .pipe(withLatestFrom(this.stateService.selectedEstimate$), takeUntilDestroyed())
      .subscribe(([layerTemplates, selectedEstimate]) => {
        this.layersTemplates = [
          ...layerTemplates.filter(
            (layerTemplate) =>
              !selectedEstimate.industry || layerTemplate.industries.includes(selectedEstimate.industry)
          ),
        ].sort((a, b) =>
          a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: 'base',
          })
        );
      });
  }

  onLayerTemplateChanged(event: ValueChangedEvent) {
    this.selectedLayerTemplate = this.layersTemplates.find((t) => t.id === event.value);
  }

  onClose() {
    this.layersFacade.toggleImportLayerTemplateDialog();
  }

  onImportLayerTemplate() {
    //load layer nodes for selected layer template
    if (!Array.isArray(this.selectedLayerTemplate.layers) || !(this.selectedLayerTemplate.layers.length > 0)) {
      this.layersFacade.layerTemplates$
        .pipe(takeUntil(this.unsubscribe$), skip(1), take(1))
        .subscribe((layerTemplates) => {
          const layerTemplate = layerTemplates.find((t) => t.id === this.selectedLayerTemplate.id);
          this.selectedLayerTemplate = layerTemplate;

          this.importLayersFromLayerTemplate();

          this.layersFacade.toggleImportLayerTemplateDialog();
        });

      this.layersFacade.loadLayerTemplateLayerNodes(this.selectedLayerTemplate.id);
    } else {
      this.importLayersFromLayerTemplate();

      this.layersFacade.toggleImportLayerTemplateDialog();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private importLayersFromLayerTemplate() {
    this.layersFacade.layers$
      .pipe(withLatestFrom(this.stateService.jobStyles$), take(1))
      .subscribe(([existingLayers, jobStyles]) => {
        const existingUndeletedLayers = existingLayers.filter((layer) => !layer.deleted);
        const layersNotOnJob = this.selectedLayerTemplate.layers.filter(
          (newLayer) =>
            !existingUndeletedLayers.some(
              (existingLayer) => existingLayer.nodeName.toLocaleLowerCase() === newLayer.nodeName.toLocaleLowerCase()
            )
        );

        const layersToImport: LayerToImport[] = layersNotOnJob.map((layer) => {
          return {
            name: layer.nodeName,
            metadata: this.getMetadataWithStyleIdFromJobStyles(jobStyles, layer.metadata) ?? {
              styleReferenceId: 'default',
            },
          };
        });

        if (layersToImport.length > 0) {
          this.layersFacade.importLayersFromLayerTemplate(layersToImport);
        }
      });
  }

  private getMetadataWithStyleIdFromJobStyles(jobStyles: Style[], metadata: LayerMetadata): LayerMetadata {
    if (!metadata?.styleReferenceId) {
      return null;
    }

    const jobStyle = jobStyles.find((jobStyle) => jobStyle.sourceId === metadata.styleReferenceId);

    if (!jobStyle) {
      return null;
    }

    return { styleReferenceId: jobStyle.id };
  }
}
