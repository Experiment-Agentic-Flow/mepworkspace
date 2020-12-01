import { SharedContentSearchFeatureModule } from './shared-content-search-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Content search transloco scope', () => {
  beforeEach(() => {
    SharedContentSearchFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(jasmine.objectContaining({
        "actionPanel": {
          "addSearchItem": "Takeoff Item",
          "createNewItem": "Create new item"
        },
        "defaultComponents": {
          "searchBar": {
            "searchTextPlaceHolder": "Type here to search",
            "search": "Search",
            "clear": "Clear",
            "searchTermRequired": "Search term is required"
          },
          "searchResults": {
            "noResultsText": "No results found"
          }
        }
      }));
    })

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(jasmine.objectContaining({
        "actionPanel": {
          "addSearchItem": "Takeoff Item",
          "createNewItem": "Create new item"
        },
        "defaultComponents": {
          "searchBar": {
            "searchTextPlaceHolder": "Type here to search",
            "search": "Search",
            "clear": "Clear",
            "searchTermRequired": "Search term is required"
          },
          "searchResults": {
            "noResultsText": "No results found"
          }
        }
      }));
    })

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(jasmine.objectContaining({
        "actionPanel": {
          "addSearchItem": "Artikel hinzufügen",
          "createNewItem": "Neuen Artikel anlegen"
        },
        "defaultComponents": {
          "searchBar": {
            "searchTextPlaceHolder": "Suchbegriff hier eingeben",
            "search": "Suchen",
            "clear": "Löschen",
            "searchTermRequired": "Suchbegriff erforderlich"
          },
          "searchResults": {
            "noResultsText": "Keine Ergebnisse gefunden"
          }
        }
      }));
    })

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(jasmine.objectContaining({
        "actionPanel": {
          "addSearchItem": "Ajouter l'article",
          "createNewItem": "Créer un nouvel article"
        },
        "defaultComponents": {
          "searchBar": {
            "searchTextPlaceHolder": "Tapez ici pour rechercher",
            "search": "Rechercher",
            "clear": "Supprimer",
            "searchTermRequired": "Le terme recherché est requis"
          },
          "searchResults": {
            "noResultsText": "Aucun résultat trouvé"
          }
        }
      }));
    })
  })

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      SharedContentSearchFeatureModule.overrideTranslations({
        'en-US': {
          defaultComponents: {
            searchResults: {
              noResultsText: 'No results found spec'
            }
          }
        }
      });

      const result = await scopeLoader['en-US']();
      expect(result.defaultComponents.searchResults.noResultsText).toEqual('No results found spec');
    });

    it('Should not override value when UK translation called', async () => {
      SharedContentSearchFeatureModule.overrideTranslations({
        'en-US': {
          defaultComponents: {
            searchResults: {
              noResultsText: 'No results found spec'
            }
          }
        }
      });

      const result = await scopeLoader['en-GB']();
      expect(result.defaultComponents.searchResults.noResultsText).not.toEqual('No results found spec');
    });
  })
});
