import { Component, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate, LayerToImport } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { Subject } from 'rxjs';
import { skip, take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-import-layers-from-layer-template',
  templateUrl: './import-layers-from-layer-template.component.html',
  styleUrls: ['./import-layers-from-layer-template.component.scss'],
})
export class ImportLayersFromLayerTemplateComponent implements OnDestroy {
  layersTemplates: LayerTemplate[];
  selectedLayerTemplate: LayerTemplate = null;

  private unsubscribe$ = new Subject();

  constructor(private layersFacade: LayersFacade) {
    layersFacade.layerTemplates$.pipe(takeUntilDestroyed()).subscribe((layerTemplates) => {
      this.layersTemplates = [...layerTemplates].sort((a, b) =>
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

  private importLayersFromLayerTemplate() {
    this.layersFacade.layers$.pipe(take(1)).subscribe((existingLayers) => {
      const existingUndeletedLayers = existingLayers.filter((layer) => !layer.deleted);
      const templateLayers = this.selectedLayerTemplate.layers.map((layer) => {
        return {
          name: layer.nodeName,
          metadata: layer.metadata?.styleReferenceId ? layer.metadata : { styleReferenceId: 'default' },
        };
      });

      const layersToImport: LayerToImport[] = templateLayers.filter(
        (newLayer) =>
          !existingUndeletedLayers.some(
            (existLayer) => existLayer.nodeName.toLocaleLowerCase() === newLayer.name.toLocaleLowerCase()
          )
      );

      if (layersToImport.length > 0) {
        this.layersFacade.importLayersFromLayerTemplate(layersToImport);
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
