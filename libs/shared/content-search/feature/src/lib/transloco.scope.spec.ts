import { SharedContentSearchFeatureModule } from './shared-content-search-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Content search transloco scope', () => {
  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', done => {
      SharedContentSearchFeatureModule.overrideInLibTranslation({});
      
      scopeLoader['en-US']().then(result => {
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
        done();
      });
    })

    it('Should check translation strings for UK', done => {
      SharedContentSearchFeatureModule.overrideInLibTranslation({});

      scopeLoader['en-GB']().then(result => {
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
        done();
      });
    })

    it('Should check translation strings for Swiss German', done => {
      SharedContentSearchFeatureModule.overrideInLibTranslation({});

      scopeLoader['de']().then(result => {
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
        done();
      });
    })

    it('Should check translation strings for Swiss French', done => {
      SharedContentSearchFeatureModule.overrideInLibTranslation({});
      
      scopeLoader['fr']().then(result => {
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
        done();
      });
    })
  })

  describe('Translation Override', () => {
    it('Should override value when US translation called', done => {
      SharedContentSearchFeatureModule.overrideInLibTranslation({
        'en-US': {
          defaultComponents: {
            searchResults: {
              noResultsText: 'No results found spec'
            }
          }
        }
      });

      scopeLoader['en-US']().then(result => {
        expect(result.defaultComponents.searchResults.noResultsText).toEqual('No results found spec');
        done();
      });
    });

    it('Should not override value when UK translation called', done => {
      SharedContentSearchFeatureModule.overrideInLibTranslation({
        'en-US': {
          defaultComponents: {
            searchResults: {
              noResultsText: 'No results found spec'
            }
          }
        }
      });

      scopeLoader['en-GB']().then(result => {
        expect(result.defaultComponents.searchResults.noResultsText).not.toEqual('No results found spec');
        done();
      });
    });
  })
});
