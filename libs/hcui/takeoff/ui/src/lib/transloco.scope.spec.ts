import { HcuiTakeoffUiModule } from './hcui-takeoff-ui.module';
import { scopeLoader } from './transloco.scope';

describe('Takeoff transloco scope', () => {
  beforeEach(() => {
    HcuiTakeoffUiModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    describe('assemblyDetails', () => {
      it('Should check translation strings for US', async () => {
        const result = await scopeLoader['en-US']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            header: 'Assembly Details',
            description: 'Assembly Description',
            noItems: 'No assembly items found',
            size: 'Size',
            base: 'Base',
            howMany: 'How Many',
            howOften: 'How Often',
            quantity: 'Quantity',
            count: "Count",
            length: "Length"
          })
        );
      });

      it('Should check translation strings for UK', async () => {
        const result = await scopeLoader['en-GB']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            header: 'Assembly Details',
            description: 'Assembly Description',
            noItems: 'No assembly items found',
            size: 'Size',
            base: 'Base',
            howMany: 'How Many',
            howOften: 'How Often',
            quantity: 'Quantity',
            count: "Count",
            length: "Length"
          })
        );
      });

      it('Should check translation strings for Swiss German', async () => {
        const result = await scopeLoader['de']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            header: 'Baugruppeninformationen',
            description: 'Beschreibung der Baugruppe',
            noItems: 'Keine Baugruppenelemente gefunden',
            size: 'Abmessung',
            base: 'Basis',
            howMany: 'Wie viele',
            howOften: 'Wie oft',
            quantity: 'Menge',
            count: "Anzahl",
            length: "Länge"
          })
        );
      });

      it('Should check translation strings for Swiss French', async () => {
        const result = await scopeLoader['fr']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            header: "Détails de l'assemblage",
            description: "Description de l'assemblage",
            noItems: "Aucun article d'assemblage trouvé",
            size: 'Dimension',
            base: 'Base',
            howMany: 'Combien',
            howOften: 'Fréquence',
            count: "Nombre",
            length: "Longueur"
          })
        );
      });
    });
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      HcuiTakeoffUiModule.overrideTranslations({
        'en-US': {
          assemblyDetails: {
            header: 'Assembly Header',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.assemblyDetails.header).toEqual('Assembly Header');
    });

    it('Should not override value when UK translation called', async () => {
      HcuiTakeoffUiModule.overrideTranslations({
        'en-US': {
          assemblyDetails: {
            header: 'Assembly Header',
          },
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.assemblyDetails.header).not.toEqual('Assembly Header');
    });
  });
});
