import { TestBed } from '@angular/core/testing';
import { DefaultLayersProvider } from './default-layers-provider';

describe('DefaultLayersProvider', () => {
  let defaultLayersProvider: DefaultLayersProvider;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DefaultLayersProvider],
    });
    defaultLayersProvider = TestBed.inject(DefaultLayersProvider);
  });

  it('should be created', () => {
    expect(defaultLayersProvider).toBeTruthy();
  });

  describe('getDefaultLayerTemplatesByRegion', () => {
    it('should return US/CA/UK default layer templates', () => {
      const result = defaultLayersProvider.getDefaultLayerTemplatesByRegion('US');
      expect(result).toEqual(defaultLayersProvider['getUsCaUkDefaultLayerTemplates']());
    });

    it('should return NL/BE default layer templates', () => {
      const result = defaultLayersProvider.getDefaultLayerTemplatesByRegion('NL');
      expect(result).toEqual(defaultLayersProvider['getNlBeDefaultLayerTemplates']());
    });

    it('should return an empty array for null region', () => {
      const result = defaultLayersProvider.getDefaultLayerTemplatesByRegion(null);
      expect(result).toEqual([]);
    });
  });

  describe('getUsCaUkDefaultLayerTemplates', () => {
    it('should return the correct US/CA/UK default layer templates', () => {
      const result = defaultLayersProvider['getUsCaUkDefaultLayerTemplates']();
      expect(result).toEqual([
        {
          name: 'Commercial (Electrical)',
          metadata: {
            description: 'For Office or Warehouse Buildings',
            industries: ['Electrical', 'ICT'],
          },
          layers: defaultLayersProvider['getUsCaUkDefaultElectricalLayers'](),
        },
        {
          name: 'Commercial (Mechanical)',
          metadata: {
            description: 'For Commercial Mechanical Projects',
            industries: ['Mechanical'],
          },
          layers: defaultLayersProvider['getUsCaUkDefaultMechanicalLayers'](),
        },
      ]);
    });
  });

  describe('getNlBeDefaultLayerTemplates', () => {
    it('should return the correct NL/BE default layer templates', () => {
      const result = defaultLayersProvider['getNlBeDefaultLayerTemplates']();
      expect(result).toEqual([
        {
          name: 'Utiliteit (elektrotechniek)',
          metadata: {
            description: 'Voor kantoor- of magazijngebouwen',
            industries: ['Electrical', 'ICT'],
          },
          layers: defaultLayersProvider['getNlBeDefaultElectricalLayers'](),
        },
        {
          name: 'Utiliteit (werktuigbouw)',
          metadata: {
            description: 'Voor werktuigbouwkundige utiliteitsprojecten',
            industries: ['Mechanical'],
          },
          layers: defaultLayersProvider['getNlBeDefaultMechanicalLayers'](),
        },
      ]);
    });
  });

  describe('getUsCaUkDefaultElectricalLayers', () => {
    it('should return the correct US/CA/UK default electrical layers', () => {
      const result = defaultLayersProvider['getUsCaUkDefaultElectricalLayers']();
      expect(result).toEqual([
        { nodeName: 'Lighting', metadata: { styleReferenceId: null } },
        { nodeName: 'Distribution', metadata: { styleReferenceId: null } },
        { nodeName: 'Feeders', metadata: { styleReferenceId: null } },
        { nodeName: 'Branch Wiring', metadata: { styleReferenceId: null } },
        { nodeName: 'Wiring Devices', metadata: { styleReferenceId: null } },
        { nodeName: 'Fire Alarm', metadata: { styleReferenceId: null } },
        { nodeName: 'Grounding', metadata: { styleReferenceId: null } },
        { nodeName: 'Controls', metadata: { styleReferenceId: null } },
        { nodeName: 'Fixtures', metadata: { styleReferenceId: null } },
        { nodeName: 'Phone & Computer', metadata: { styleReferenceId: null } },
        { nodeName: 'Security', metadata: { styleReferenceId: null } },
        { nodeName: 'Demolition', metadata: { styleReferenceId: null } },
      ]);
    });
  });

  describe('getUsCaUkDefaultMechanicalLayers', () => {
    it('should return the correct US/CA/UK default mechanical layers', () => {
      const result = defaultLayersProvider['getUsCaUkDefaultMechanicalLayers']();
      expect(result).toEqual([
        { nodeName: 'Chilled Water', metadata: { styleReferenceId: null } },
        { nodeName: 'Domestic Cold Water', metadata: { styleReferenceId: null } },
        { nodeName: 'Domestic Hot Water', metadata: { styleReferenceId: null } },
        { nodeName: 'Hydronic Supply', metadata: { styleReferenceId: null } },
        { nodeName: 'Hydronic Return', metadata: { styleReferenceId: null } },
        { nodeName: 'Sanitary', metadata: { styleReferenceId: null } },
        { nodeName: 'Natural Gas', metadata: { styleReferenceId: null } },
        { nodeName: 'Venting', metadata: { styleReferenceId: null } },
        { nodeName: 'Demolition', metadata: { styleReferenceId: null } },
      ]);
    });
  });

  describe('getNlBeDefaultElectricalLayers', () => {
    it('should return the correct NL/BE default electrical layers', () => {
      const result = defaultLayersProvider['getNlBeDefaultElectricalLayers']();
      expect(result).toEqual([
        { nodeName: 'Verlichting', metadata: { styleReferenceId: null } },
        { nodeName: 'Verdeling', metadata: { styleReferenceId: null } },
        { nodeName: 'Voeding', metadata: { styleReferenceId: null } },
        { nodeName: 'Bedrading', metadata: { styleReferenceId: null } },
        { nodeName: 'Schakelmateriaal', metadata: { styleReferenceId: null } },
        { nodeName: 'Brandalarm', metadata: { styleReferenceId: null } },
        { nodeName: 'Aarding', metadata: { styleReferenceId: null } },
        { nodeName: 'Bediening', metadata: { styleReferenceId: null } },
        { nodeName: 'Armaturen', metadata: { styleReferenceId: null } },
        { nodeName: 'Telefoon & computer', metadata: { styleReferenceId: null } },
        { nodeName: 'Beveiliging', metadata: { styleReferenceId: null } },
        { nodeName: 'Sloop', metadata: { styleReferenceId: null } },
      ]);
    });
  });

  describe('getNlBeDefaultMechanicalLayers', () => {
    it('should return the correct NL/BE default mechanical layers', () => {
      const result = defaultLayersProvider['getNlBeDefaultMechanicalLayers']();
      expect(result).toEqual([
        { nodeName: 'Gekoeld water', metadata: { styleReferenceId: null } },
        { nodeName: 'Drinkwater', metadata: { styleReferenceId: null } },
        { nodeName: 'Verwarmd tapwater', metadata: { styleReferenceId: null } },
        { nodeName: 'CV aanvoer', metadata: { styleReferenceId: null } },
        { nodeName: 'CV retour', metadata: { styleReferenceId: null } },
        { nodeName: 'Sanitair', metadata: { styleReferenceId: null } },
        { nodeName: 'Aardgas', metadata: { styleReferenceId: null } },
        { nodeName: 'Ontluchting', metadata: { styleReferenceId: null } },
        { nodeName: 'Sloop', metadata: { styleReferenceId: null } },
      ]);
    });
  });
});
