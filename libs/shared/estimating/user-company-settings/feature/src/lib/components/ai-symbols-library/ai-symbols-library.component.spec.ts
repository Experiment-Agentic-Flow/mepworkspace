import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISymbol, AISymbolByName, AutocountAICategory } from '@hcworkspace/shared/estimating/autocount/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { AISymbolsLibraryComponent } from './ai-symbols-library.component';

describe('AiSymbolsLibraryComponent', () => {
  let component: AISymbolsLibraryComponent;
  let fixture: ComponentFixture<AISymbolsLibraryComponent>;
  let autocountApi: AutocountApi;

  beforeEach(async () => {
    autocountApi = MockService(AutocountApi, {
      AISymbols: signal([]),
      deleteAISymbols: jest.fn(),
      patchAISymbols: jest.fn(),
      loadAISymbols: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        AISymbolsLibraryComponent,
      ],
      providers: [{ provide: AutocountApi, useValue: autocountApi }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = null;
    component = null;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AISymbolsLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('effects', () => {
    it('should load AI symbols', () => {
      createComponent();
      expect(autocountApi.loadAISymbols).toHaveBeenCalled();
    });

    it('should sort AI symbols by category and name and then group it by category and name', () => {
      const aiSymbols: AISymbol[] = [
        { id: '1', name: 'Symbol A', category: AutocountAICategory.SwitchesAndSensors, iconUrl: 'url1' },
        { id: '2', name: 'Symbol A4', category: ScheduleCategory.SwitchesAndSensors, iconUrl: 'url2' },
        { id: '3', name: 'Symbol A', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url3' },
        { id: '35', name: 'Symbol A5', category: ScheduleCategory.OutletsAndReceptacles, iconUrl: 'url35' },
        { id: '4', name: 'Symbol C', category: AutocountAICategory.Communications, iconUrl: 'url4' },
        { id: '43', name: 'Symbol C', category: AutocountAICategory.Communications, iconUrl: 'url43' },
        { id: '5', name: 'Symbol D', category: null, iconUrl: 'url5' },
      ];

      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(aiSymbols));

      createComponent();

      expect(component.filteredAiSymbolsByCategory()).toEqual([
        {
          category: AutocountAICategory.Communications,
          categoryLabel: 'autoCount.aiSymbol.Communications',
          symbolsByName: [
            {
              name: 'Symbol C',
              symbols: [
                {
                  id: '4',
                  name: 'Symbol C',
                  category: AutocountAICategory.Communications,
                  categoryLabel: 'autoCount.aiSymbol.Communications',
                  iconUrl: 'url4',
                },
                {
                  id: '43',
                  name: 'Symbol C',
                  category: AutocountAICategory.Communications,
                  categoryLabel: 'autoCount.aiSymbol.Communications',
                  iconUrl: 'url43',
                },
              ],
            },
          ],
        },
        {
          category: AutocountAICategory.OutletsAndReceptacles,
          categoryLabel: 'autoCount.aiSymbol.ReceptacleRecognition',
          symbolsByName: [
            {
              name: 'Symbol A',
              symbols: [
                {
                  id: '3',
                  name: 'Symbol A',
                  category: AutocountAICategory.OutletsAndReceptacles,
                  categoryLabel: 'autoCount.aiSymbol.ReceptacleRecognition',
                  iconUrl: 'url3',
                },
              ],
            },
            {
              name: 'Symbol A5',
              symbols: [
                {
                  id: '35',
                  name: 'Symbol A5',
                  category: AutocountAICategory.OutletsAndReceptacles,
                  categoryLabel: 'autoCount.aiSymbol.ReceptacleRecognition',
                  iconUrl: 'url35',
                },
              ],
            },
          ],
        },
        {
          category: AutocountAICategory.SwitchesAndSensors,
          categoryLabel: 'autoCount.aiSymbol.SwitchRecognition',
          symbolsByName: [
            {
              name: 'Symbol A',
              symbols: [
                {
                  id: '1',
                  name: 'Symbol A',
                  category: AutocountAICategory.SwitchesAndSensors,
                  categoryLabel: 'autoCount.aiSymbol.SwitchRecognition',
                  iconUrl: 'url1',
                },
              ],
            },
            {
              name: 'Symbol A4',
              symbols: [
                {
                  id: '2',
                  name: 'Symbol A4',
                  category: AutocountAICategory.SwitchesAndSensors,
                  categoryLabel: 'autoCount.aiSymbol.SwitchRecognition',
                  iconUrl: 'url2',
                },
              ],
            },
          ],
        },
        {
          category: ScheduleCategory.Uncategorized,
          categoryLabel: 'autoCount.scheduleCategories.Uncategorized',
          symbolsByName: [
            {
              name: 'Symbol D',
              symbols: [
                {
                  id: '5',
                  name: 'Symbol D',
                  category: ScheduleCategory.Uncategorized,
                  categoryLabel: 'autoCount.scheduleCategories.Uncategorized',
                  iconUrl: 'url5',
                },
              ],
            },
          ],
        },
      ]);
    });
  });

  describe('startEditing', () => {
    it('should set selected symbols by name and reset deletedAISymbolIds', () => {
      createComponent();

      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));
      component.selectedSymbolsByName = null;

      const symbolClass: AISymbolByName = {
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: AutocountAICategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url2' },
        ],
      };
      component.startEditing(symbolClass);

      expect(component.selectedSymbolsByName).toEqual(symbolClass);
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });
  });

  describe('cancelEditing', () => {
    it('should reset selected symbols by name and deletedAISymbolIds', () => {
      createComponent();
      component.selectedSymbolsByName = {
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: AutocountAICategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url2' },
        ],
      };
      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));
      component.cancelEditing();

      expect(component.selectedSymbolsByName).toBeNull();
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });
  });

  describe('saveChanges', () => {
    it('should do nothing if no symbols are selected', () => {
      createComponent();

      component.selectedSymbolsByName = null;
      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));

      component.saveChanges();

      expect(component.deletedAISymbolIds()).toEqual(new Set(['1', '2', '3']));
    });

    it('should save changes and reset selected symbols by name and deletedAISymbolIds', () => {
      createComponent();
      component.selectedSymbolsByName = {
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: AutocountAICategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url2' },
        ],
      };
      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));
      component.saveChanges();

      expect(autocountApi.deleteAISymbols).toHaveBeenCalledWith(['1', '2', '3']);

      expect(component.selectedSymbolsByName).toBeNull();
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });

    it('should do nothing if there are no symbol changes', () => {
      createComponent();
      component.selectedSymbolsByName = {
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: AutocountAICategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url2' },
        ],
      };
      component.deletedAISymbolIds.set(new Set<string>());

      component.saveChanges();

      expect(autocountApi.deleteAISymbols).not.toHaveBeenCalled();
      expect(component.selectedSymbolsByName).toEqual({
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: AutocountAICategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url2' },
        ],
      });
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });
  });

  describe('hasSymbolsChanges', () => {
    it('should return true if there are changed symbol ids', () => {
      createComponent();
      component.deletedAISymbolIds.set(new Set(['1', '2']));

      expect(component.hasSymbolsChanges()).toBe(true);
    });

    it('should return false if there are no changed symbol ids', () => {
      createComponent();
      component.deletedAISymbolIds.set(new Set());

      expect(component.hasSymbolsChanges()).toBe(false);
    });
  });

  describe('filteredAiSymbolsByCategory', () => {
    const testSymbols: AISymbol[] = [
      { id: '1', name: 'Cable Tray', category: AutocountAICategory.Communications, iconUrl: 'url1' },
      { id: '2', name: 'Conduit', category: AutocountAICategory.Communications, iconUrl: 'url2' },
      { id: '3', name: 'Duplex Outlet', category: AutocountAICategory.OutletsAndReceptacles, iconUrl: 'url3' },
    ];

    it('should return all categories when search is empty', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      expect(component.filteredAiSymbolsByCategory().length).toBe(2);
    });

    it('should show all symbols in a category when the category label matches the search', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('communications');
      const result = component.filteredAiSymbolsByCategory();

      expect(result.length).toBe(1);
      expect(result[0].symbolsByName.length).toBe(2);
    });

    it('should filter to matching symbols only when the category label does not match', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('cable');
      const result = component.filteredAiSymbolsByCategory();

      expect(result.length).toBe(1);
      expect(result[0].symbolsByName.length).toBe(1);
      expect(result[0].symbolsByName[0].name).toBe('Cable Tray');
    });

    it('should exclude categories with no matching symbols or label', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('test');

      expect(component.filteredAiSymbolsByCategory()).toEqual([]);
    });

    it('should filter case insensitive', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('cABLE');

      expect(component.filteredAiSymbolsByCategory()[0].symbolsByName[0].name).toBe('Cable Tray');
    });
  });

  describe('clearSearch', () => {
    it('should reset searchText to an empty string', () => {
      createComponent();

      component.searchText.set('some search value');
      component.clearSearch();

      expect(component.searchText()).toBe('');
    });
  });

  describe('deleteAISymbol', () => {
    it('should add symbol id to deletedAISymbolIds', () => {
      createComponent();

      component.deleteAISymbol('1');

      expect(component.deletedAISymbolIds()).toEqual(new Set(['1']));
    });

    it('should not add symbol id to deletedAISymbolIds if it is already there', () => {
      createComponent();

      component.deletedAISymbolIds.set(new Set(['1']));
      component.deleteAISymbol('1');

      expect(component.deletedAISymbolIds()).toEqual(new Set(['1']));
    });

    it('should not affect other symbol ids in deletedAISymbolIds', () => {
      createComponent();

      component.deletedAISymbolIds.set(new Set(['1', '2']));
      component.deleteAISymbol('1');

      expect(component.deletedAISymbolIds()).toEqual(new Set(['1', '2']));
    });
  });

  describe('toggleMoveMenu', () => {
    it('should keep menu closed when no classes are selected', () => {
      createComponent();

      component.toggleMoveMenu();

      expect(component.isMoveMenuOpen).toBe(false);
    });

    it('should toggle menu when one or more classes are selected', () => {
      jest
        .spyOn(autocountApi, 'AISymbols')
        .mockImplementation(
          signal([{ id: '1', name: 'Class A', category: AutocountAICategory.Communications, iconUrl: 'url1' }])
        );
      createComponent();

      component.checkSymbolByName(component.filteredAiSymbolsByCategory()[0].symbolsByName[0]);

      component.toggleMoveMenu();
      expect(component.isMoveMenuOpen).toBe(true);

      component.toggleMoveMenu();
      expect(component.isMoveMenuOpen).toBe(false);
    });
  });

  describe('moveCategoryOptions', () => {
    it('should keep all category options enabled when no classes are selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: AutocountAICategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: AutocountAICategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const options = component.moveCategoryOptions();

      expect(options.some((option) => option.disabled)).toBe(false);
    });

    it('should disable option for categories already selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: AutocountAICategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: AutocountAICategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      component.checkSymbolByName(component.filteredAiSymbolsByCategory()[0].symbolsByName[0]);
      const options = component.moveCategoryOptions();

      const selectedCategoryOption = options.find((option) => option.value === AutocountAICategory.Communications);
      const unselectedCategoryOption = options.find((option) => option.value === AutocountAICategory.FireAlarm);

      expect(selectedCategoryOption?.disabled).toBe(true);
      expect(unselectedCategoryOption?.disabled).toBe(false);
    });
  });

  describe('moveSelectedClassesToCategory', () => {
    it('should not call patchAISymbols when no classes are selected', () => {
      createComponent();
      component.isMoveMenuOpen = true;

      component.moveSelectedClassesToCategory(ScheduleCategory.ConduitsAndRaceways);

      expect(autocountApi.patchAISymbols).not.toHaveBeenCalled();
      expect(component.isMoveMenuOpen).toBe(false);
    });

    it('should patch selected symbol ids, clear selection and close menu', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: AutocountAICategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class A', category: AutocountAICategory.Communications, iconUrl: 'url2' },
          { id: '3', name: 'Class B', category: AutocountAICategory.Communications, iconUrl: 'url3' },
        ])
      );
      createComponent();
      component.isMoveMenuOpen = true;

      component.checkSymbolByName(component.filteredAiSymbolsByCategory()[0].symbolsByName[0]);

      component.moveSelectedClassesToCategory(ScheduleCategory.Pipes);

      expect(autocountApi.patchAISymbols).toHaveBeenCalledWith({
        symbolsIds: ['1', '2'],
        category: ScheduleCategory.Pipes,
      });
      expect(component.isMoveMenuOpen).toBe(false);
    });
  });

  describe('onDocumentClick', () => {
    it('should do nothing when move menu is already closed', () => {
      createComponent();
      component.isMoveMenuOpen = false;

      const event = new MouseEvent('click');
      Object.defineProperty(event, 'target', { value: document.createElement('div') });
      component.onDocumentClick(event);

      expect(component.isMoveMenuOpen).toBe(false);
    });

    it('should close move menu when clicking outside move menu container', () => {
      createComponent();
      component.isMoveMenuOpen = true;

      const outsideElement = document.createElement('div');
      const event = new MouseEvent('click');
      Object.defineProperty(event, 'target', { value: outsideElement });
      component.onDocumentClick(event);

      expect(component.isMoveMenuOpen).toBe(false);
    });

    it('should close move menu when clicking inside component but outside move menu container', () => {
      createComponent();
      component.isMoveMenuOpen = true;

      const event = new MouseEvent('click');
      Object.defineProperty(event, 'target', { value: fixture.nativeElement });
      component.onDocumentClick(event);

      expect(component.isMoveMenuOpen).toBe(false);
    });

    it('should keep move menu open when clicking inside move menu container', () => {
      createComponent();
      component.isMoveMenuOpen = true;

      const moveMenuElement = fixture.nativeElement.querySelector('.ai-symbols-left-panel-menu');
      const event = new MouseEvent('click');
      Object.defineProperty(event, 'target', { value: moveMenuElement });
      component.onDocumentClick(event);

      expect(component.isMoveMenuOpen).toBe(true);
    });
  });
});
