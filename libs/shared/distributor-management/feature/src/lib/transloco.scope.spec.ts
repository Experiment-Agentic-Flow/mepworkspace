import { SharedDistributorManagementFeatureModule } from './shared-distributor-management-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Distributor management transloco scope', () => {
  beforeEach(() => {
    SharedDistributorManagementFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(
        jasmine.objectContaining({
          distributorsGrid: {
            distributorId: 'Distributor ID',
            distributorName: 'Distributor Name',
            distributorAddress: 'Distributor Address',
            statusChangeDate: 'Status Change Date',
            status: 'Status',
          },
          "noDistributorConnections": {
            "title": "Let's get started!",
            "message": "Click \"Add Distributor\" to find & add distributors."
          }
        })
      );
    });

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(
        jasmine.objectContaining({
          distributorsGrid: {
            distributorId: 'Distributor ID',
            distributorName: 'Distributor Name',
            distributorAddress: 'Distributor Address',
            statusChangeDate: 'Status Change Date',
            status: 'Status',
          },
          "noDistributorConnections": {
            "title": "Let's get started!",
            "message": "Click \"Add Distributor\" to find & add distributors."
          }
        })
      );
    });

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          distributorsGrid: {
            distributorId: 'Lieferant-ID',
            distributorName: 'Name des Lieferanten',
            distributorAddress: 'Adresse des Lieferanten',
            statusChangeDate: 'Datum der Statusänderung',
            status: 'Status',
          },
          "noDistributorConnections": {
            "title": "Los geht‘s!",
            "message": "Klicken Sie auf „Lieferant hinzufügen“, um Lieferanten zu suchen und hinzuzufügen."
          }
        })
      );
    });

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          distributorsGrid: {
            distributorId: 'ID du distributeur',
            distributorName: 'Nom du distributeur',
            distributorAddress: 'Adresse du distributeur',
            statusChangeDate: 'Date de changement du statut',
            status: 'Statut',
          },
          "noDistributorConnections": {
            "title": "C'est parti!",
            "message": "Cliquez sur «Ajouter un distributeur» pour rechercher et ajouter des distributeurs."
          }
        })
      );
    });
  });

  
  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedDistributorManagementFeatureModule.overrideTranslations({
        'en-US': {
          distributorsGrid: {
            status: 'sts'
          }
        }
      });
      const result = await scopeLoader['en-US']();
      expect(result.distributorsGrid.status).toEqual('sts');
    });

    it('should not override value when UK translation called', async () => {
      SharedDistributorManagementFeatureModule.overrideTranslations({
        'en-US': {
          distributorsGrid: {
            status: 'sts'
          }
        }
      });
      const result = await scopeLoader['en-GB']();
      expect(result.distributorsGrid.status).not.toEqual('sts');
    });
  })
});
