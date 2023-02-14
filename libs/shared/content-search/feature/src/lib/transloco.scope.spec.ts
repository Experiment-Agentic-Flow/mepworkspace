import { SharedContentSearchFeatureModule } from './shared-content-search-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Content search transloco scope', () => {
  beforeEach(() => {
    SharedContentSearchFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(
        jasmine.objectContaining({
          actionPanel: {
            addSearchItem: 'Add Item',
            createNewItem: 'Create new item',
            filterIconTooltip: 'Filter Results',
            filterIconDisabledTooltip: 'Filters are unavailable for category search results',
          },
          defaultComponents: {
            searchBar: {
              searchTextPlaceHolder: 'Type here to search',
              search: 'Search',
              clear: 'Clear',
              searchTermRequired: 'Search term is required',
              searchTheEntireLibrary: 'Search The Entire Library',
            },
            searchResults: {
              noResultsText: 'No results found',
              beginYourSearch: {
                title: 'Begin Your Search',
                message: 'Use a keyword to begin searching',
              },
            },
            resultFilterPanel: {
              applyFilters: 'Apply Filters',
              apply: 'Apply',
              cancel: 'Cancel',
              close: 'Close',
              showMore: 'Show More',
            },
            appliedResultFilterPanel: {
              filtersApplied: 'Filters Applied',
              clear: 'Clear All',
            },
          },
        })
      );
    });

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(
        jasmine.objectContaining({
          actionPanel: {
            addSearchItem: 'Add Item',
            createNewItem: 'Create new item',
            filterIconTooltip: 'Filter Results',
            filterIconDisabledTooltip: 'Filters are unavailable for category search results',
          },
          defaultComponents: {
            searchBar: {
              searchTextPlaceHolder: 'Type here to search',
              search: 'Search',
              clear: 'Clear',
              searchTermRequired: 'Search term is required',
              searchTheEntireLibrary: 'Search The Entire Library',
            },
            searchResults: {
              noResultsText: 'No results found',
              beginYourSearch: {
                title: 'Begin Your Search',
                message: 'Use category drilldowns or a keyword to begin searching',
              },
            },
            resultFilterPanel: {
              applyFilters: 'Apply Filters',
              apply: 'Apply',
              cancel: 'Cancel',
              close: 'Close',
              showMore: 'Show More',
            },
            appliedResultFilterPanel: {
              filtersApplied: 'Filters Applied',
              clear: 'Clear All',
            },
          },
        })
      );
    });

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(
        jasmine.objectContaining({
          actionPanel: {
            addSearchItem: 'Artikel hinzufügen',
            createNewItem: 'Neuen Artikel anlegen',
            filterIconTooltip: 'Ergebnisse filtern',
            filterIconDisabledTooltip: 'Filter sind für Kategoriesuchergebnisse nicht verfügbar',
          },
          defaultComponents: {
            searchBar: {
              searchTextPlaceHolder: 'Suchbegriff hier eingeben',
              search: 'Suchen',
              clear: 'Löschen',
              searchTermRequired: 'Suchbegriff erforderlich',
              searchTheEntireLibrary: 'Suchen Sie in der gesamten Bibliothek',
            },
            searchResults: {
              noResultsText: 'Keine Ergebnisse gefunden',
              beginYourSearch: {
                title: 'Starten Sie Ihre Suche',
                message: 'Starten Sie Ihre Suche, indem Sie die Kategorien durchsuchen oder einen Suchbegriff eingeben',
              },
            },
            resultFilterPanel: {
              applyFilters: 'Filter anwenden',
              apply: 'Übernehmen',
              cancel: 'Abbrechen',
              close: 'Schliessen',
              showMore: 'Zeig mehr',
            },
            appliedResultFilterPanel: {
              filtersApplied: 'Angewandte Filter',
              clear: 'Alle löschen',
            },
          },
        })
      );
    });

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(
        jasmine.objectContaining({
          actionPanel: {
            addSearchItem: "Ajouter l'article",
            createNewItem: 'Créer un nouvel article',
            filterIconTooltip: 'Filtrer les résultats',
            filterIconDisabledTooltip:
              'Les filtres ne sont pas disponibles pour les résultats de la recherche par catégorie',
          },
          defaultComponents: {
            searchBar: {
              searchTextPlaceHolder: 'Tapez ici pour rechercher',
              search: 'Rechercher',
              clear: 'Supprimer',
              searchTermRequired: 'Le terme recherché est requis',
              searchTheEntireLibrary: 'Rechercher dans toute la bibliothèque',
            },
            searchResults: {
              noResultsText: 'Aucun résultat trouvé',
              beginYourSearch: {
                title: 'Lancer votre recherche',
                message: 'Utiliser les listes hiérarchiques de catégories ou un mot-clé pour lancer la recherche',
              },
            },
            resultFilterPanel: {
              applyFilters: 'Appliquer les filtres',
              apply: 'Appliquer',
              cancel: 'Annuler',
              close: 'Fermer',
              showMore: 'Montre plus',
            },
            appliedResultFilterPanel: {
              filtersApplied: 'Filtres appliqués',
              clear: 'Tout effacer',
            },
          },
        })
      );
    });
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      SharedContentSearchFeatureModule.overrideTranslations({
        'en-US': {
          defaultComponents: {
            searchResults: {
              noResultsText: 'No results found spec',
            },
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.defaultComponents.searchResults.noResultsText).toEqual('No results found spec');
    });

    it('Should not override value when UK translation called', async () => {
      SharedContentSearchFeatureModule.overrideTranslations({
        'en-US': {
          defaultComponents: {
            searchResults: {
              noResultsText: 'No results found spec',
            },
          },
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.defaultComponents.searchResults.noResultsText).not.toEqual('No results found spec');
    });
  });
});
