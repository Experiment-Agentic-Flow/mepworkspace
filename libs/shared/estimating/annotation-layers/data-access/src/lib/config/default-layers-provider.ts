import { Injectable } from '@angular/core';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { LayerNodeToCreate, LayerTemplateToCreate } from '@hcworkspace/shared/estimating/annotation-layers/model';

@Injectable({
  providedIn: 'root',
})
export class DefaultLayersProvider {
  public getDefaultLayerTemplatesByRegion(region: Region): LayerTemplateToCreate[] {
    switch (region) {
      case 'US':
      case 'CA':
      case 'UK':
        return this.getUsCaUkDefaultLayerTemplates();
      case 'NL':
      case 'BE':
        return this.getNlBeDefaultLayerTemplates();
      default:
        return [];
    }
  }

  private getUsCaUkDefaultLayerTemplates(): LayerTemplateToCreate[] {
    const electricalLayerNodes = this.getUsCaUkDefaultElectricalLayers();

    const electricalLayerTemplate: LayerTemplateToCreate = {
      name: 'Commercial (Electrical)',
      metadata: {
        description: 'For Office or Warehouse Buildings',
        industries: ['Electrical', 'ICT'],
      },
      layers: electricalLayerNodes,
    };

    const mechanicalLayerNodes = this.getUsCaUkDefaultMechanicalLayers();

    const mechanicalLayerTemplate: LayerTemplateToCreate = {
      name: 'Commercial (Mechanical)',
      metadata: {
        description: 'For Commercial Mechanical Projects',
        industries: ['Mechanical'],
      },
      layers: mechanicalLayerNodes,
    };

    return [electricalLayerTemplate, mechanicalLayerTemplate];
  }

  private getNlBeDefaultLayerTemplates(): LayerTemplateToCreate[] {
    const electricalLayerNodes = this.getNlBeDefaultElectricalLayers();

    const electricalLayerTemplate: LayerTemplateToCreate = {
      name: 'Utiliteit (elektrotechniek)',
      metadata: {
        description: 'Voor kantoor- of magazijngebouwen',
        industries: ['Electrical', 'ICT'],
      },
      layers: electricalLayerNodes,
    };

    const mechanicalLayerNodes = this.getNlBeDefaultMechanicalLayers();

    const mechanicalLayerTemplate: LayerTemplateToCreate = {
      name: 'Utiliteit (werktuigbouw)',
      metadata: {
        description: 'Voor werktuigbouwkundige utiliteitsprojecten',
        industries: ['Mechanical'],
      },
      layers: mechanicalLayerNodes,
    };

    return [electricalLayerTemplate, mechanicalLayerTemplate];
  }

  private getUsCaUkDefaultElectricalLayers(): LayerNodeToCreate[] {
    return [
      {
        nodeName: 'Lighting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Distribution',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Feeders',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Branch Wiring',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Wiring Devices',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Fire Alarm',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Grounding',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Controls',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Fixtures',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Phone & Computer',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Security',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Demolition',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }

  private getUsCaUkDefaultMechanicalLayers(): LayerNodeToCreate[] {
    return [
      {
        nodeName: 'Chilled Water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Domestic Cold Water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Domestic Hot Water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Hydronic Supply',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Hydronic Return',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Sanitary',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Natural Gas',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Venting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Demolition',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }

  private getNlBeDefaultElectricalLayers(): LayerNodeToCreate[] {
    return [
      {
        nodeName: 'Verlichting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Verdeling',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Voeding',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Bedrading',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Schakelmateriaal',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Brandalarm',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Aarding',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Bediening',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Armaturen',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Telefoon & computer',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Beveiliging',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Sloop',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }

  private getNlBeDefaultMechanicalLayers(): LayerNodeToCreate[] {
    return [
      {
        nodeName: 'Gekoeld water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Drinkwater',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Verwarmd tapwater',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'CV aanvoer',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'CV retour',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Sanitair',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Aardgas',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Ontluchting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        nodeName: 'Sloop',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }
}
