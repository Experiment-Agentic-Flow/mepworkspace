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
            "title": "No Distributor Connections",
            "message": "Please add a new distributor connection to get started"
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
            "title": "No Distributor Connections",
            "message": "Please add a new distributor connection to get started"
          }
        })
      );
    });

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          distributorsGrid: {
            distributorId: '[Distributor ID]',
            distributorName: '[Distributor Name]',
            distributorAddress: '[Distributor Address]',
            statusChangeDate: '[Status Change Date]',
            status: 'Status',
          },
          "noDistributorConnections": {
            "title": "Keine Lieferantenbeziehungen",
            "message": "Bitte eine neue Lieferantenbeziehung hinzufügen, um zu beginnen"
          }
        })
      );
    });

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          distributorsGrid: {
            distributorId: '[Distributor ID]',
            distributorName: '[Distributor Name]',
            distributorAddress: '[Distributor Address]',
            statusChangeDate: '[Status Change Date]',
            status: 'Statut',
          },
          "noDistributorConnections": {
            "title": "Aucune connexion avec le distributeur",
            "message": "Veuillez ajouter une connexion pour démarrer"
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
