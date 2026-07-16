import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISymbol, AISymbolClass, PatternSymbolCategory } from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockModule, MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { AISymbolsLibraryComponent } from './ai-symbols-library.component';

validateDevExtremeLicense();

describe('AiSymbolsLibraryComponent', () => {
  let component: AISymbolsLibraryComponent;
  let fixture: ComponentFixture<AISymbolsLibraryComponent>;
  let autocountApi: AutocountApi;
  let dialogService: MepDialogService;
  let deleteConfirmationSubject: Subject<boolean>;

  beforeEach(async () => {
    autocountApi = MockService(AutocountApi, {
      AISymbols: signal([]),
      deleteAISymbols: jest.fn(),
      patchAISymbols: jest.fn(),
      loadAISymbols: jest.fn(),
    });

    deleteConfirmationSubject = new Subject<boolean>();

    dialogService = MockService(MepDialogService, {
      deleteConfirmation: jest.fn().mockReturnValue({ afterClosed$: deleteConfirmationSubject.asObservable() }),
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
        MockModule(DxTooltipModule),
      ],
      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: MepDialogService, useValue: dialogService },
      ],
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
        { id: '1', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
        { id: '2', name: 'Symbol A4', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url2' },
        { id: '3', name: 'Symbol A', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'url3' },
        { id: '35', name: 'Symbol A5', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'url35' },
        { id: '4', name: 'Symbol C', category: PatternSymbolCategory.Communications, iconUrl: 'url4' },
        { id: '43', name: 'Symbol C', category: PatternSymbolCategory.Communications, iconUrl: 'url43' },
        { id: '5', name: 'Symbol D', category: null, iconUrl: 'url5' },
      ];

      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(aiSymbols));

      createComponent();

      expect(component.filteredAiSymbolCategories()).toEqual([
        {
          category: PatternSymbolCategory.Communications,
          categoryLabel: 'autoCount.categories.COMMUNICATIONS',
          classes: [
            {
              category: PatternSymbolCategory.Communications,
              name: 'Symbol C',
              symbols: [
                {
                  id: '4',
                  name: 'Symbol C',
                  category: PatternSymbolCategory.Communications,
                  categoryLabel: 'autoCount.categories.COMMUNICATIONS',
                  iconUrl: 'url4',
                },
                {
                  id: '43',
                  name: 'Symbol C',
                  category: PatternSymbolCategory.Communications,
                  categoryLabel: 'autoCount.categories.COMMUNICATIONS',
                  iconUrl: 'url43',
                },
              ],
            },
          ],
        },
        {
          category: PatternSymbolCategory.OutletsAndReceptacles,
          categoryLabel: 'autoCount.categories.OUTLETS_AND_RECEPTACLES',
          classes: [
            {
              category: PatternSymbolCategory.OutletsAndReceptacles,
              name: 'Symbol A',
              symbols: [
                {
                  id: '3',
                  name: 'Symbol A',
                  category: PatternSymbolCategory.OutletsAndReceptacles,
                  categoryLabel: 'autoCount.categories.OUTLETS_AND_RECEPTACLES',
                  iconUrl: 'url3',
                },
              ],
            },
            {
              category: PatternSymbolCategory.OutletsAndReceptacles,
              name: 'Symbol A5',
              symbols: [
                {
                  id: '35',
                  name: 'Symbol A5',
                  category: PatternSymbolCategory.OutletsAndReceptacles,
                  categoryLabel: 'autoCount.categories.OUTLETS_AND_RECEPTACLES',
                  iconUrl: 'url35',
                },
              ],
            },
          ],
        },
        {
          category: PatternSymbolCategory.SwitchesAndSensors,
          categoryLabel: 'autoCount.categories.SWITCHES_AND_SENSORS',
          classes: [
            {
              category: PatternSymbolCategory.SwitchesAndSensors,
              name: 'Symbol A',
              symbols: [
                {
                  id: '1',
                  name: 'Symbol A',
                  category: PatternSymbolCategory.SwitchesAndSensors,
                  categoryLabel: 'autoCount.categories.SWITCHES_AND_SENSORS',
                  iconUrl: 'url1',
                },
              ],
            },
            {
              category: PatternSymbolCategory.SwitchesAndSensors,
              name: 'Symbol A4',
              symbols: [
                {
                  id: '2',
                  name: 'Symbol A4',
                  category: PatternSymbolCategory.SwitchesAndSensors,
                  categoryLabel: 'autoCount.categories.SWITCHES_AND_SENSORS',
                  iconUrl: 'url2',
                },
              ],
            },
          ],
        },
        {
          category: null,
          categoryLabel: 'autoCount.uncategorized',
          classes: [
            {
              category: null,
              name: 'Symbol D',
              symbols: [
                {
                  id: '5',
                  name: 'Symbol D',
                  category: null,
                  categoryLabel: 'autoCount.uncategorized',
                  iconUrl: 'url5',
                },
              ],
            },
          ],
        },
      ]);
    });

    it('should squash ScheduleCategory.SwitchesAndSensors to PatternSymbolCategory.SwitchesAndSensors', () => {
      const aiSymbols: AISymbol[] = [
        { id: '1', name: 'Switch A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
      ];
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(aiSymbols));

      createComponent();

      const categories = component.filteredAiSymbolCategories();
      expect(categories[0].category).toBe(PatternSymbolCategory.SwitchesAndSensors);
      expect(categories[0].classes[0].category).toBe(PatternSymbolCategory.SwitchesAndSensors);
    });

    it('should squash ScheduleCategory.OutletsAndReceptacles to PatternSymbolCategory.OutletsAndReceptacles', () => {
      const aiSymbols: AISymbol[] = [
        { id: '1', name: 'Outlet A', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'url1' },
      ];
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(aiSymbols));

      createComponent();

      const categories = component.filteredAiSymbolCategories();
      expect(categories[0].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
      expect(categories[0].classes[0].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
    });

    it('should use schedule category translation key when category is only in ScheduleCategory', () => {
      const aiSymbols: AISymbol[] = [
        { id: '1', name: 'Light A', category: PatternSymbolCategory.LightingFixtures, iconUrl: 'url1' },
      ];
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(aiSymbols));

      createComponent();

      const categories = component.filteredAiSymbolCategories();
      expect(categories[0].categoryLabel).toBe('autoCount.categories.LIGHTING_FIXTURES');
    });

    it('should update editingClass reference when symbols are reloaded', () => {
      const aiSymbolsSignal = signal<AISymbol[]>([
        { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
        { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
      ]);

      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(aiSymbolsSignal);
      createComponent();

      const initialClass = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find(
          (symbolClass) =>
            symbolClass.name === 'Class A' && symbolClass.category === PatternSymbolCategory.Communications
        ) as AISymbolClass;

      component.startEditClass(initialClass);

      aiSymbolsSignal.set([
        { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
        { id: '3', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url3' },
        { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
      ]);
      fixture.detectChanges();

      const reloadedClass = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find(
          (symbolClass) =>
            symbolClass.name === 'Class A' && symbolClass.category === PatternSymbolCategory.Communications
        ) as AISymbolClass;

      expect(component.editingClass).toBe(reloadedClass);
      expect(component.editingClass?.symbols.length).toBe(2);
    });
  });

  describe('startEditClass', () => {
    it('should set selected symbols by name and reset deletedAISymbolIds', () => {
      createComponent();

      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));
      component.editingClass = null;

      const symbolClass: AISymbolClass = {
        category: PatternSymbolCategory.SwitchesAndSensors,
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url2' },
        ],
      };
      component.startEditClass(symbolClass);

      expect(component.editingClass).toEqual(symbolClass);
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });
  });

  describe('cancelEditClass', () => {
    it('should reset selected symbols by name and deletedAISymbolIds', () => {
      createComponent();
      component.editingClass = {
        category: PatternSymbolCategory.SwitchesAndSensors,
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url2' },
        ],
      };
      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));
      component.cancelEditClass();

      expect(component.editingClass).toBeNull();
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });
  });

  describe('saveChanges', () => {
    it('should do nothing if no symbols are selected', () => {
      createComponent();

      component.editingClass = null;
      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));

      component.saveChanges();

      expect(component.deletedAISymbolIds()).toEqual(new Set(['1', '2', '3']));
    });

    it('should save changes and reset selected symbols by name and deletedAISymbolIds', () => {
      createComponent();
      component.editingClass = {
        category: PatternSymbolCategory.Communications,
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'url2' },
        ],
      };
      component.deletedAISymbolIds.set(new Set(['1', '2', '3']));
      component.saveChanges();

      expect(autocountApi.deleteAISymbols).toHaveBeenCalledWith(['1', '2', '3']);

      expect(component.editingClass).toBeNull();
      expect(component.deletedAISymbolIds()).toEqual(new Set<string>());
    });

    it('should do nothing if there are no symbol changes', () => {
      createComponent();
      component.editingClass = {
        category: PatternSymbolCategory.SwitchesAndSensors,
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url2' },
        ],
      };
      component.deletedAISymbolIds.set(new Set<string>());

      component.saveChanges();

      expect(autocountApi.deleteAISymbols).not.toHaveBeenCalled();
      expect(component.editingClass).toEqual({
        category: PatternSymbolCategory.SwitchesAndSensors,
        name: 'Symbol A',
        symbols: [
          { id: '1', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url1' },
          { id: '2', name: 'Symbol A', category: PatternSymbolCategory.SwitchesAndSensors, iconUrl: 'url2' },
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
      { id: '1', name: 'Cable Tray', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
      { id: '2', name: 'Conduit', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
      { id: '3', name: 'Duplex Outlet', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'url3' },
    ];

    it('should return all categories when search is empty', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      expect(component.filteredAiSymbolCategories().length).toBe(2);
    });

    it('should show all symbols in a category when the category label matches the search', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('communications');
      const result = component.filteredAiSymbolCategories();

      expect(result.length).toBe(1);
      expect(result[0].classes.length).toBe(2);
    });

    it('should filter to matching symbols only when the category label does not match', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('cable');
      const result = component.filteredAiSymbolCategories();

      expect(result.length).toBe(1);
      expect(result[0].classes.length).toBe(1);
      expect(result[0].classes[0].name).toBe('Cable Tray');
    });

    it('should exclude categories with no matching symbols or label', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('test');

      expect(component.filteredAiSymbolCategories()).toEqual([]);
    });

    it('should filter case insensitive', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(signal(testSymbols));
      createComponent();

      component.searchText.set('cABLE');

      expect(component.filteredAiSymbolCategories()[0].classes[0].name).toBe('Cable Tray');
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

  describe('checkClass', () => {
    it('should mark class as checked and keep other class unchanged', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classToCheck = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((symbolClass) => symbolClass.name === 'Class A') as AISymbolClass;

      component.checkClass(classToCheck);

      const updatedClasses = component.filteredAiSymbolCategories().flatMap((category) => category.classes);
      expect(updatedClasses.find((symbolClass) => symbolClass.name === 'Class A')?.checked).toBe(true);
      expect(updatedClasses.find((symbolClass) => symbolClass.name === 'Class B')?.checked).toBeUndefined();
    });

    it('should uncheck class when it is already checked', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classToToggle = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((symbolClass) => symbolClass.name === 'Class A') as AISymbolClass;

      component.checkClass(classToToggle);
      const updatedClassToToggle = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((symbolClass) => symbolClass.name === 'Class A') as AISymbolClass;
      component.checkClass(updatedClassToToggle);

      const updatedClasses = component.filteredAiSymbolCategories().flatMap((category) => category.classes);
      expect(updatedClasses.find((symbolClass) => symbolClass.name === 'Class A')?.checked).toBe(false);
      expect(updatedClasses.find((symbolClass) => symbolClass.name === 'Class B')?.checked).toBeUndefined();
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
          signal([{ id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' }])
        );
      createComponent();

      jest.spyOn(component, 'canMoveSelectedClasses').mockReturnValue(true);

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
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const options = component.moveCategoryOptions();

      expect(options.some((option) => option.disabled)).toBe(false);
    });

    it('should disable option for categories already selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();
      component.checkClass(component.filteredAiSymbolCategories()[0].classes[0]);

      const options = component.moveCategoryOptions();

      const selectedCategoryOption = options.find((option) => option.value === PatternSymbolCategory.Communications);
      const unselectedCategoryOption = options.find((option) => option.value === PatternSymbolCategory.FireAlarm);

      expect(selectedCategoryOption?.disabled).toBe(true);
      expect(unselectedCategoryOption?.disabled).toBe(false);
    });
  });

  describe('moveSelectedClassesToCategory', () => {
    it('should not call patchAISymbols when no classes are selected', () => {
      createComponent();
      component.isMoveMenuOpen = true;

      component.moveSelectedClassesToCategory(PatternSymbolCategory.ConduitsAndRaceways);

      expect(autocountApi.patchAISymbols).not.toHaveBeenCalled();
      expect(component.isMoveMenuOpen).toBe(false);
    });

    it('should patch selected symbol ids, clear selection and close menu', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
          { id: '3', name: 'Class B', category: PatternSymbolCategory.Communications, iconUrl: 'url3' },
        ])
      );
      createComponent();
      component.isMoveMenuOpen = true;

      jest.spyOn(component, 'getCheckedClasses').mockReturnValue([
        {
          category: PatternSymbolCategory.Communications,
          name: 'Class A',
          checked: true,
          symbols: [
            { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
            { id: '2', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
          ],
        },
      ]);

      component.moveSelectedClassesToCategory(PatternSymbolCategory.Pipes);

      expect(autocountApi.patchAISymbols).toHaveBeenCalledWith({
        symbolsIds: ['1', '2'],
        category: PatternSymbolCategory.Pipes,
      });
      expect(component.isMoveMenuOpen).toBe(false);
    });
  });

  describe('onSaveClassName', () => {
    it('should do nothing when no class is being edited', () => {
      createComponent();
      component.editingClass = null;

      component.onSaveClassName('New Name');

      expect(autocountApi.patchAISymbols).not.toHaveBeenCalled();
    });

    it('should not patch symbols when trimmed name does not change', () => {
      createComponent();
      component.editingClass = {
        category: PatternSymbolCategory.Communications,
        name: 'Class A',
        symbols: [
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
        ],
      };

      component.onSaveClassName('  Class A  ');

      expect(autocountApi.patchAISymbols).not.toHaveBeenCalled();
      expect(component.editingClass.name).toBe('Class A');
    });

    it('should patch symbols and update class name when trimmed name changes', () => {
      createComponent();
      component.editingClass = {
        category: PatternSymbolCategory.Communications,
        name: 'Class A',
        symbols: [
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
        ],
      };

      component.onSaveClassName('  Class B  ');

      expect(autocountApi.patchAISymbols).toHaveBeenCalledWith({
        symbolsIds: ['1', '2'],
        name: 'Class B',
      });
      expect(component.editingClass.name).toBe('Class B');
    });

    it('should patch symbols with empty string when name is only whitespace', () => {
      createComponent();
      component.editingClass = {
        category: PatternSymbolCategory.FireAlarm,
        name: 'Class Z',
        symbols: [
          { id: '7', name: 'Class Z', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url7' },
          { id: '8', name: 'Class Z', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url8' },
        ],
      };

      component.onSaveClassName('   ');

      expect(autocountApi.patchAISymbols).toHaveBeenCalledWith({
        symbolsIds: ['7', '8'],
        name: '',
      });
      expect(component.editingClass.name).toBe('');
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

    it('should close move menu when click target is null', () => {
      createComponent();
      component.isMoveMenuOpen = true;

      const event = new MouseEvent('click');
      Object.defineProperty(event, 'target', { value: null });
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

  describe('canDeleteSelectedClasses', () => {
    it('should return false when no classes are selected', () => {
      jest
        .spyOn(autocountApi, 'AISymbols')
        .mockImplementation(
          signal([{ id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' }])
        );
      createComponent();

      expect(component.canDeleteSelectedClasses()).toBe(false);
    });

    it('should return true when one or more classes are selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classToCheck = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((symbolClass) => symbolClass.name === 'Class A') as AISymbolClass;

      component.checkClass(classToCheck);

      expect(component.canDeleteSelectedClasses()).toBe(true);
    });
  });

  describe('deleteSelectedClasses', () => {
    it('should do nothing when no classes are selected', () => {
      createComponent();

      component.deleteSelectedClasses();

      expect(dialogService.deleteConfirmation).not.toHaveBeenCalled();
      expect(autocountApi.deleteAISymbols).not.toHaveBeenCalled();
    });

    it('should open a confirmation dialog when classes are selected', () => {
      jest
        .spyOn(autocountApi, 'AISymbols')
        .mockImplementation(
          signal([{ id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' }])
        );
      createComponent();

      component.checkClass(component.filteredAiSymbolCategories()[0].classes[0]);
      component.deleteSelectedClasses();

      expect(dialogService.deleteConfirmation).toHaveBeenCalled();
    });

    it('should call deleteAISymbols with selected symbol ids when dialog is confirmed', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
        ])
      );
      createComponent();

      component.checkClass(component.filteredAiSymbolCategories()[0].classes[0]);
      component.deleteSelectedClasses();
      deleteConfirmationSubject.next(true);

      expect(autocountApi.deleteAISymbols).toHaveBeenCalledWith(['1', '2']);
    });

    it('should not call deleteAISymbols when dialog is cancelled', () => {
      jest
        .spyOn(autocountApi, 'AISymbols')
        .mockImplementation(
          signal([{ id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' }])
        );
      createComponent();

      component.checkClass(component.filteredAiSymbolCategories()[0].classes[0]);
      component.deleteSelectedClasses();
      deleteConfirmationSubject.next(false);

      expect(autocountApi.deleteAISymbols).not.toHaveBeenCalled();
    });

    it('should set editingClass to null when the editing class is among the deleted classes', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classA = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((sc) => sc.name === 'Class A') as AISymbolClass;

      component.startEditClass(classA);
      component.checkClass(
        component
          .filteredAiSymbolCategories()
          .flatMap((category) => category.classes)
          .find((sc) => sc.name === 'Class A') as AISymbolClass
      );
      component.deleteSelectedClasses();
      deleteConfirmationSubject.next(true);

      expect(component.editingClass).toBeNull();
    });

    it('should keep editingClass unchanged when the editing class is not among the deleted classes', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classA = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((sc) => sc.name === 'Class A') as AISymbolClass;

      const classB = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((sc) => sc.name === 'Class B') as AISymbolClass;

      component.startEditClass(classA);
      component.checkClass(classB);
      component.deleteSelectedClasses();
      deleteConfirmationSubject.next(true);

      expect(component.editingClass?.name).toBe('Class A');
    });
  });

  describe('canMergeSelectedClasses', () => {
    it('should return false when no classes are selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      expect(component.canMergeSelectedClasses()).toBe(false);
    });

    it('should return false when only one class is selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classToCheck = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((symbolClass) => symbolClass.name === 'Class A') as AISymbolClass;

      component.checkClass(classToCheck);

      expect(component.canMergeSelectedClasses()).toBe(false);
    });

    it('should return true when two or more classes from the same category are selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const allClasses = component.filteredAiSymbolCategories().flatMap((category) => category.classes);
      allClasses.forEach((symbolClass) => component.checkClass(symbolClass));

      expect(component.canMergeSelectedClasses()).toBe(true);
    });

    it('should return false when classes from different categories are selected ', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const allClasses = component.filteredAiSymbolCategories().flatMap((category) => category.classes);
      allClasses.forEach((symbolClass) => component.checkClass(symbolClass));

      expect(component.canMergeSelectedClasses()).toBe(false);
    });

    it('should return false when 2 classes from same category and 1 from different category are selected', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
          { id: '3', name: 'Class C', category: PatternSymbolCategory.FireAlarm, iconUrl: 'url3' },
        ])
      );
      createComponent();

      const allClasses = component.filteredAiSymbolCategories().flatMap((category) => category.classes);
      allClasses.forEach((symbolClass) => component.checkClass(symbolClass));

      expect(component.canMergeSelectedClasses()).toBe(false);
    });

    it('should dynamically update when checking/unchecking classes', () => {
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(
        signal([
          { id: '1', name: 'Class A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
          { id: '2', name: 'Class B', category: PatternSymbolCategory.Communications, iconUrl: 'url2' },
        ])
      );
      createComponent();

      const classes = component.filteredAiSymbolCategories().flatMap((category) => category.classes);
      const classA = classes.find((c) => c.name === 'Class A');
      const classB = classes.find((c) => c.name === 'Class B');

      // Initially disabled (no selection)
      expect(component.canMergeSelectedClasses()).toBe(false);

      // Check only classA - disabled (1 class)
      component.checkClass(classA);
      expect(component.canMergeSelectedClasses()).toBe(false);

      component.checkClass(classB);
      // Now enabled (2 classes from same category)
      expect(component.canMergeSelectedClasses()).toBe(true);

      // Uncheck classA
      const updatedClassA = component
        .filteredAiSymbolCategories()
        .flatMap((category) => category.classes)
        .find((c) => c.name === 'Class A');
      component.checkClass(updatedClassA);
      // Back to disabled (1 class)
      expect(component.canMergeSelectedClasses()).toBe(false);
    });
  });

  describe('effects > editingClass synchronization', () => {
    it('should update editingClass reference when AISymbols signal changes and editing class is found', () => {
      const aiSymbolsSignal = signal<AISymbol[]>([
        { id: '1', name: 'Symbol A', category: PatternSymbolCategory.Communications, iconUrl: 'url1' },
      ]);
      jest.spyOn(autocountApi, 'AISymbols').mockImplementation(aiSymbolsSignal);

      createComponent();

      const currentClass = component
        .filteredAiSymbolCategories()
        .flatMap((c) => c.classes)
        .find((c) => c.name === 'Symbol A' && c.category === PatternSymbolCategory.Communications);
      component.editingClass = currentClass;

      aiSymbolsSignal.set([
        { id: '1', name: 'Symbol A', category: PatternSymbolCategory.Communications, iconUrl: 'url1-updated' },
      ]);
      fixture.detectChanges();

      const updatedClass = component
        .filteredAiSymbolCategories()
        .flatMap((c) => c.classes)
        .find((c) => c.name === 'Symbol A' && c.category === PatternSymbolCategory.Communications);
      expect(component.editingClass).toBe(updatedClass);
    });
  });
});
