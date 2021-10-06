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
          myDistributors: 'My Distributors',
          addDistributor: 'Add Distributor',
          distributorsGrid: {
            deleteDistributorSuccess: 'Successfully removed distributor',
            deleteDistributorFailure: 'Failed to remove distributor',
            deleteTooltip: 'Remove Distributor',
            disableDeleteTooltip: 'Select a distributor to remove',
            disableDeleteTooltipOnSubmittedStatus: 'Submitted distributors cannot be removed',
            distributorId: 'Distributor ID',
            distributorName: 'Distributor Name',
            distributorAddress: 'Distributor Address',
            statusChangeDate: 'Status Change Date',
            status: 'Status',
          },
          addDistributors: {
            searchCriteria: 'Search Criteria',
            zipCode: 'ZIP / Postal Code',
            distance: 'Distance',
            industry: 'Industry',
            search: 'Search',
            beginYourSearchTextTitle: 'Enter Search Criteria',
            beginYourSearchTextMessage: 'Please enter search criteria to find distributors',
            addConnection: 'Add Connection',
            addConnectionDisabledTooltip: 'To add a connection, select a row first',
          },
          noDistributorConnections: {
            title: "Let's get started!",
            message: 'Click "Add Distributor" to find & add distributors.',
          },
          status: {
            submitted: 'Submitted',
            approved: 'Approved',
            rejected: 'Rejected',
          },
        })
      );
    });

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'My Distributors',
          addDistributor: 'Add Distributor',
          distributorsGrid: {
            deleteDistributorSuccess: 'Successfully removed distributor',
            deleteDistributorFailure: 'Failed to remove distributor',
            deleteTooltip: 'Remove Distributor',
            disableDeleteTooltip: 'Select a distributor to remove',
            disableDeleteTooltipOnSubmittedStatus: 'Submitted distributors cannot be removed',
            distributorId: 'Distributor ID',
            distributorName: 'Distributor Name',
            distributorAddress: 'Distributor Address',
            statusChangeDate: 'Status Change Date',
            status: 'Status',
          },
          addDistributors: {
            searchCriteria: 'Search Criteria',
            zipCode: 'ZIP / Postal Code',
            distance: 'Distance',
            industry: 'Industry',
            search: 'Search',
            beginYourSearchTextTitle: 'Enter Search Criteria',
            beginYourSearchTextMessage: 'Please enter search criteria to find distributors',
            addConnection: 'Add Connection',
            addConnectionDisabledTooltip: 'To add a connection, select a row first',
          },
          noDistributorConnections: {
            title: "Let's get started!",
            message: 'Click "Add Distributor" to find & add distributors.',
          },
          status: {
            submitted: 'Submitted',
            approved: 'Approved',
            rejected: 'Rejected',
          },
        })
      );
    });

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'Meine Lieferanten',
          addDistributor: 'Lieferant hinzufügen',
          distributorsGrid: {
            deleteDistributorSuccess: 'Lieferant wurde erfolgreich entfernt',
            deleteDistributorFailure: 'Fehler beim Entfernen des Lieferanten',
            deleteTooltip: 'Lieferanten entfernen',
            disableDeleteTooltip: 'Wählen Sie einen Lieferanten, der entfernt werden soll',
            disableDeleteTooltipOnSubmittedStatus: 'Eingereichte Lieferanten können nicht entfernt werden',
            distributorId: 'Lieferant-ID',
            distributorName: 'Name des Lieferanten',
            distributorAddress: 'Adresse des Lieferanten',
            statusChangeDate: 'Datum der Statusänderung',
            status: 'Status',
          },
          addDistributors: {
            searchCriteria: 'Suchkriterien',
            zipCode: 'PLZ / Postleitzahl',
            distance: 'Entfernung',
            industry: 'Branche',
            search: 'Suche',
            beginYourSearchTextTitle: 'Suchkriterien eingeben',
            beginYourSearchTextMessage: 'Bitte geben Sie Suchkriterien ein, um Lieferanten zu finden',
            addConnection: 'Beziehung hinzufügen',
            addConnectionDisabledTooltip: 'Wählen Sie zum Hinzufügen einer Beziehung zuerst eine Zeile aus',
          },
          noDistributorConnections: {
            title: 'Los geht‘s!',
            message: 'Klicken Sie auf „Lieferant hinzufügen“, um Lieferanten zu suchen und hinzuzufügen.',
          },
          status: {
            submitted: 'Anstehend',
            approved: 'Angenommen',
            rejected: 'Abgelehnt',
          },
        })
      );
    });

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          myDistributors: 'Mes distributeurs',
          addDistributor: 'Ajouter un distributeur',
          distributorsGrid: {
            deleteDistributorSuccess: 'Le distributeur a bien été supprimé',
            deleteDistributorFailure: 'Impossible de supprimer le distributeur',
            deleteTooltip: 'Supprimer le distributeur',
            disableDeleteTooltip: 'Sélectionner un distributeur à supprimer',
            disableDeleteTooltipOnSubmittedStatus: 'Impossible de supprimer les distributeurs soumis',
            distributorId: 'ID du distributeur',
            distributorName: 'Nom du distributeur',
            distributorAddress: 'Adresse du distributeur',
            statusChangeDate: 'Date de changement du statut',
            status: 'Statut',
          },
          addDistributors: {
            searchCriteria: 'Critère de recherche',
            zipCode: ' CP / Code postal',
            distance: 'Distance',
            industry: 'Secteur',
            search: 'Rechercher',
            beginYourSearchTextTitle: 'Entrer un critère de recherche',
            beginYourSearchTextMessage: 'Veuillez entrer un critère de recherche pour trouver les distributeurs',
            addConnection: 'Ajouter une connexion',
            addConnectionDisabledTooltip: 'Pour ajouter une connexion, sélectionnez d\'abord une ligne',
          },
          noDistributorConnections: {
            title: "C'est parti!",
            message: 'Cliquez sur «Ajouter un distributeur» pour rechercher et ajouter des distributeurs.',
          },
          status: {
            submitted: 'En attente',
            approved: 'Approuvé',
            rejected: 'Rejetée',
          },
        })
      );
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedDistributorManagementFeatureModule.overrideTranslations({
        'en-US': {
          distributorsGrid: {
            status: 'sts',
          },
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.distributorsGrid.status).toEqual('sts');
    });

    it('should not override value when UK translation called', async () => {
      SharedDistributorManagementFeatureModule.overrideTranslations({
        'en-US': {
          distributorsGrid: {
            status: 'sts',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.distributorsGrid.status).not.toEqual('sts');
    });
  });
});
