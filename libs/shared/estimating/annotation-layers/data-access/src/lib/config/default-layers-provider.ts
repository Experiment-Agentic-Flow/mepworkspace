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
        name: 'Lighting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Distribution',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Feeders',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Branch Wiring',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Wiring Devices',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Fire Alarm',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Grounding',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Controls',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Fixtures',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Phone & Computer',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Security',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Demolition',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }

  private getUsCaUkDefaultMechanicalLayers(): LayerNodeToCreate[] {
    return [
      {
        name: 'Chilled Water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Domestic Cold Water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Domestic Hot Water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Hydronic Supply',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Hydronic Return',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Sanitary',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Natural Gas',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Venting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Demolition',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }

  private getNlBeDefaultElectricalLayers(): LayerNodeToCreate[] {
    return [
      {
        name: 'Verlichting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Verdeling',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Voeding',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Bedrading',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Schakelmateriaal',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Brandalarm',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Aarding',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Bediening',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Armaturen',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Telefoon & computer',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Beveiliging',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Sloop',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }

  private getNlBeDefaultMechanicalLayers(): LayerNodeToCreate[] {
    return [
      {
        name: 'Gekoeld water',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Drinkwater',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Verwarmd tapwater',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'CV aanvoer',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'CV retour',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Sanitair',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Aardgas',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Ontluchting',
        metadata: {
          styleReferenceId: null,
        },
      },
      {
        name: 'Sloop',
        metadata: {
          styleReferenceId: null,
        },
      },
    ];
  }
}
