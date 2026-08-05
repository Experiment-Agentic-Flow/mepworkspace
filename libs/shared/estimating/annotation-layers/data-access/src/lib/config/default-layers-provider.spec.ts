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
        { name: 'Lighting', metadata: { styleReferenceId: null } },
        { name: 'Distribution', metadata: { styleReferenceId: null } },
        { name: 'Feeders', metadata: { styleReferenceId: null } },
        { name: 'Branch Wiring', metadata: { styleReferenceId: null } },
        { name: 'Wiring Devices', metadata: { styleReferenceId: null } },
        { name: 'Fire Alarm', metadata: { styleReferenceId: null } },
        { name: 'Grounding', metadata: { styleReferenceId: null } },
        { name: 'Controls', metadata: { styleReferenceId: null } },
        { name: 'Fixtures', metadata: { styleReferenceId: null } },
        { name: 'Phone & Computer', metadata: { styleReferenceId: null } },
        { name: 'Security', metadata: { styleReferenceId: null } },
        { name: 'Demolition', metadata: { styleReferenceId: null } },
      ]);
    });
  });

  describe('getUsCaUkDefaultMechanicalLayers', () => {
    it('should return the correct US/CA/UK default mechanical layers', () => {
      const result = defaultLayersProvider['getUsCaUkDefaultMechanicalLayers']();
      expect(result).toEqual([
        { name: 'Chilled Water', metadata: { styleReferenceId: null } },
        { name: 'Domestic Cold Water', metadata: { styleReferenceId: null } },
        { name: 'Domestic Hot Water', metadata: { styleReferenceId: null } },
        { name: 'Hydronic Supply', metadata: { styleReferenceId: null } },
        { name: 'Hydronic Return', metadata: { styleReferenceId: null } },
        { name: 'Sanitary', metadata: { styleReferenceId: null } },
        { name: 'Natural Gas', metadata: { styleReferenceId: null } },
        { name: 'Venting', metadata: { styleReferenceId: null } },
        { name: 'Demolition', metadata: { styleReferenceId: null } },
      ]);
    });
  });

  describe('getNlBeDefaultElectricalLayers', () => {
    it('should return the correct NL/BE default electrical layers', () => {
      const result = defaultLayersProvider['getNlBeDefaultElectricalLayers']();
      expect(result).toEqual([
        { name: 'Verlichting', metadata: { styleReferenceId: null } },
        { name: 'Verdeling', metadata: { styleReferenceId: null } },
        { name: 'Voeding', metadata: { styleReferenceId: null } },
        { name: 'Bedrading', metadata: { styleReferenceId: null } },
        { name: 'Schakelmateriaal', metadata: { styleReferenceId: null } },
        { name: 'Brandalarm', metadata: { styleReferenceId: null } },
        { name: 'Aarding', metadata: { styleReferenceId: null } },
        { name: 'Bediening', metadata: { styleReferenceId: null } },
        { name: 'Armaturen', metadata: { styleReferenceId: null } },
        { name: 'Telefoon & computer', metadata: { styleReferenceId: null } },
        { name: 'Beveiliging', metadata: { styleReferenceId: null } },
        { name: 'Sloop', metadata: { styleReferenceId: null } },
      ]);
    });
  });

  describe('getNlBeDefaultMechanicalLayers', () => {
    it('should return the correct NL/BE default mechanical layers', () => {
      const result = defaultLayersProvider['getNlBeDefaultMechanicalLayers']();
      expect(result).toEqual([
        { name: 'Gekoeld water', metadata: { styleReferenceId: null } },
        { name: 'Drinkwater', metadata: { styleReferenceId: null } },
        { name: 'Verwarmd tapwater', metadata: { styleReferenceId: null } },
        { name: 'CV aanvoer', metadata: { styleReferenceId: null } },
        { name: 'CV retour', metadata: { styleReferenceId: null } },
        { name: 'Sanitair', metadata: { styleReferenceId: null } },
        { name: 'Aardgas', metadata: { styleReferenceId: null } },
        { name: 'Ontluchting', metadata: { styleReferenceId: null } },
        { name: 'Sloop', metadata: { styleReferenceId: null } },
      ]);
    });
  });
});
