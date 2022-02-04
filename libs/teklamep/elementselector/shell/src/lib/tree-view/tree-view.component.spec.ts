/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { TreeViewComponent } from './tree-view.component';
import { DevextremeTestDoublesModule, DxTreeViewTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import {
  keyEvent,
  UtilsService,
  MeasureUnit,
  SelectableProperties,
  SelectedItem,
} from '@hcworkspace/teklamep/elementselector/util';
import { TreeViewComponentMocks } from './tree-view.component.mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import * as fromESActions from '../+state/elementselector-shell.actions';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import {
  ErrorState,
  TreeViewState,
  SelectablePropertiesState,
  FiltersState,
  TrimbleIdState,
  EditComponentState,
  SelectedItemState,
} from '../+state/elementselector-shell.reducer';
import { Property } from '@hcworkspace/teklamep/shared/data-access-msds';
import { By } from '@angular/platform-browser';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

describe('TreeViewComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    TreeView: TreeViewState;
    SelectableProperties: SelectablePropertiesState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
    EditComponent: EditComponentState;
    SelectedItem: SelectedItemState;
  }>;
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let service: ErrorHandlerService;
  let translate: TranslocoService;

  const newValue = 'test_value';
  const noDataWarning = false;
  const testManufacturers = [
    {
      id: 'test_id',
      name: 'test_name',
      productLineList: [],
      categories: undefined,
      disabled: false,
    },
  ];

  const testSelectablePropContent: SelectableProperties = {
    type: [
      {
        displayValue: 'displayValue_Type',
        value: 'value_Type',
        measureUnit: MeasureUnit.none,
        sortingValue: 'sortingValue_Type',
        disabled: false,
        softSelected: false,
      },
    ],
    d1: [
      {
        displayValue: 'displayValue_D1',
        value: 'value_D1',
        measureUnit: MeasureUnit.DN,
        sortingValue: 'sortingValue_D1',
        disabled: false,
        softSelected: false,
      },
    ],
  };

  const testSelectablePropHeader: Property[] = [
    {
      propertyName: 'propertyName_1',
      sortingPropertyName: 'sortingPropertyName_1',
      translationKey: 'translationKey_1',
    },
    {
      propertyName: 'propertyName_2',
      sortingPropertyName: 'sortingPropertyName_2',
      translationKey: 'translationKey_2',
    },
  ];

  const mockedState = {
    Error: {
      error: newValue,
      warning: { name: newValue, type: newValue },
    },
    TreeView: {
      manufacturers: testManufacturers,
      noContent: noDataWarning,
      showTreeViewLoading: false,
    },
    SelectableProperties: {
      selectablePropertiesContent: testSelectablePropContent,
      selectablePropertiesHeader: testSelectablePropHeader,
      components: [],
      showSelectablePropertiesLoading: false,
      noContent: false,
    },
    Filters: {
      discipline: 'test_discipline',
      shape: {
        id: 'test_shape',
        name: 'test_shape',
      },
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine',
      fittingsList: ['test-fitting'],
      areFiltersDisabled: false,
    },
    TrimbleId: {
      trimbleId: 'test_trimbleId',
    },
    EditComponent: {
      editComponent: undefined,
      isComponentLoading: false,
    },
    SelectedItem: {
      manufacturerName: 'test_manufacturerName',
      productLineName: 'test_productLineName',
      properties: [],
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [TreeViewComponent],
      imports: [
        TeklamepSharedLoadingScreenModule,
        HttpClientTestingModule,
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
      ],
      providers: [
        provideMockStore({ initialState: mockedState }),
        UtilsService,
        ErrorHandlerService,
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
    store = TestBed.inject<
      Store<{
        Error: ErrorState;
        TreeView: TreeViewState;
        SelectableProperties: SelectablePropertiesState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
        EditComponent: EditComponentState;
        SelectedItem: SelectedItemState;
      }>
    >(Store) as MockStore<{
      Error: ErrorState;
      TreeView: TreeViewState;
      SelectableProperties: SelectablePropertiesState;
      Filters: FiltersState;
      TrimbleId: TrimbleIdState;
      EditComponent: EditComponentState;
      SelectedItem: SelectedItemState;
    }>;
    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;

    service = TestBed.inject(ErrorHandlerService);
    fixture.detectChanges();
    translate = TestBed.inject(TranslocoService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Test if the value selected appears in the text box', () => {
    const itemData = {
      manufacturerId: 'test_manufacturerId',
      id: 'test_id',
      name: 'test_productLineTest123',
    };

    component.selectedProductLine = itemData;

    fixture.detectChanges();

    const getFilter = (filterText: string) =>
      fixture.debugElement
        .queryAll(By.css('.dx-list-select'))
        .find((element) => element.nativeElement.getAttribute('ng-reflect-value') === filterText);

    expect(getFilter(itemData.name)).not.toBe(undefined);
  });

  using
    .cases(
      // deselect
      [{ itemData: TreeViewComponentMocks.productLine }, TreeViewComponentMocks.deselectItem],
      // clicking on a manufacturer
      [
        {
          itemData: {
            ...TreeViewComponentMocks.productLine,
            productLineList: ['mock'],
          },
        },
        TreeViewComponentMocks.clickOnManufacturerItem,
      ],
      // select
      [{ itemData: { ...TreeViewComponentMocks.productLine, id: '2' } }, TreeViewComponentMocks.selectItem]
    )
    .it('test select item event', (event, expectedResult) => {
      spyOn((component as any).filtersStore, 'dispatch');
      spyOn(component, 'selectItem').and.callThrough();
      const manufacturerName = 'testManufacturer';
      component.manufacturers = [
        {
          id: event.itemData.manufacturerId,
          name: manufacturerName,
          categories: undefined,
          disabled: undefined,
          tags: undefined,
          productLineList: undefined,
        },
      ];
      component.searchValue = 'test';
      component.selectedProductLine = TreeViewComponentMocks.productLine;

      component.selectItem(event);

      expect(component.searchValue).toEqual(expectedResult.searchValue);
      expect(component.selectedProductLine).toEqual(expectedResult.selectedProductLine);
      if (expectedResult.callTimes !== 0) {
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledWith(
          fromESActions.changeProductLine({
            newSelectedProductLine:
              event.itemData.id === TreeViewComponentMocks.productLine.id ? '' : event.itemData.id,
          })
        );

        expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledWith(
          fromESActions.changeSelectedItemManufacturer({
            manufacturer: manufacturerName,
          })
        );
        expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledWith(
          fromESActions.changeSelectedItemProductLine({
            productLine: event.itemData.name,
          })
        );
      }
    });

  describe('tryToSelect cases', () => {
    let treeViewMock: DxTreeViewTestDoubleComponent;

    beforeEach(() => {
      treeViewMock = new DxTreeViewTestDoubleComponent();
      spyOn(component, 'selectItem').and.callFake(() => {});
      spyOn(component, 'selectLast').and.callFake(() => {});
    });
    afterEach(() => {
      TestBed.resetTestingModule();
    });

    using
      .cases(
        // try to select with searchValue and 1 result
        [TreeViewComponentMocks.searchValueOneResult, TreeViewComponentMocks.searchValueOneResultExpected],
        // try to select on enter with no searchValue and 1 productLine in list
        [TreeViewComponentMocks.noSearchValueNoFocus, TreeViewComponentMocks.noSearchValueNoFocusExpected],

        // try to select with no matching productLines
        [TreeViewComponentMocks.searchValueNoMatch, TreeViewComponentMocks.searchValueNoMatchOrFocusExpected]
      )
      .it('test if selection is made', (input, expectedResult) => {
        component.manufacturers = input.manufacturers;
        component.searchValue = input.searchValue;

        component.tryToSelect(treeViewMock);

        expect(component.selectItem).toHaveBeenCalledTimes(expectedResult.selectItemCall);
      });

    using
      .cases(
        // try to select with no searchValue on losing focus with 1 productline in list
        [TreeViewComponentMocks.noSearchValueFocus, TreeViewComponentMocks.searchValueNoMatchOrFocusExpected]
      )
      .it('test if selection is made', (input, expectedResult) => {
        component.manufacturers = input.manufacturers;
        component.searchValue = input.searchValue;

        component.tryToSelect(treeViewMock, input.focusOut);

        expect(component.selectItem).toHaveBeenCalledTimes(expectedResult.selectItemCall);
      });

    using
      .cases(
        // on up arrow key press
        [TreeViewComponentMocks.upArrowKeyPressed, 1],
        // on down arrow key press
        [TreeViewComponentMocks.downArrowKeyPressed, 1],
        // on pressing another key
        [TreeViewComponentMocks.anotherKeyPressed, 0]
      )
      .it('test key down event', (input, expectedResult) => {
        spyOn(input.element.nextElementSibling, 'focus');

        component.keyDownEvent(input);

        expect(input.element.nextElementSibling.focus).toHaveBeenCalledTimes(expectedResult);
      });
  });

  using
    .cases(
      // event is invalid type
      [{ event: undefined }, { deselectionCalls: 0, passFocusCall: 0, searchValue: '' }],
      // deselect without focus pass
      [
        { event: { type: 'click' }, value: 'test' },
        { deselectionCalls: 1, passFocusCall: 0, searchValue: 'test' },
      ],
      // deselect with focus pass
      [
        { event: { type: keyEvent.KeyUp }, value: 'test' },
        { deselectionCalls: 1, passFocusCall: 1, searchValue: 'test' },
      ]
    )
    .it('text on remove event', (input, expectedResult) => {
      spyOn(component, 'deselectElement');
      spyOn(component, 'passFocus');

      component.onRemove(input);

      expect(component.searchValue).toEqual(expectedResult.searchValue);
      expect(component.deselectElement).toHaveBeenCalledTimes(expectedResult.deselectionCalls);
      expect(component.passFocus).toHaveBeenCalledTimes(expectedResult.passFocusCall);
    });

  it('test if focus is passed', fakeAsync(() => {
    spyOn(window, 'setTimeout').and.callThrough();
    const dummyElement = document.createElement('input');
    const dummyHTMLCollection: HTMLCollectionOf<Element> = {
      item(index: number) {
        return dummyElement;
      },
      namedItem(name: string) {
        return dummyElement;
      },

      length: 1,
    };

    spyOn(document, 'getElementById').and.returnValue(dummyElement);
    spyOn(dummyElement, 'getElementsByClassName').and.returnValue(dummyHTMLCollection);
    spyOn(dummyElement, 'focus').and.callFake(() => {});

    component.passFocus();
    tick(11);
    fixture.detectChanges();

    expect(window.setTimeout).toHaveBeenCalledTimes(1);
    expect(document.getElementById).toHaveBeenCalledTimes(1);
    expect(dummyElement.getElementsByClassName).toHaveBeenCalledTimes(1);
    expect(dummyElement.focus).toHaveBeenCalledTimes(1);
  }));

  using
    .cases(
      // no manufacturers
      [[], []],
      //  no generic manufacturer in array
      [
        TreeViewComponentMocks.noGenericManufacturerInArray,
        TreeViewComponentMocks.noGenericManufacturerInArrayExpected,
      ],
      //  array contains generic manufacturer (array already sorted)
      [
        TreeViewComponentMocks.genericManufacturerInSortedArray,
        TreeViewComponentMocks.genericManufacturerInSortedArrayExpected,
      ],
      // array contains generic manufacturer (array not sorted)
      [TreeViewComponentMocks.genericManufacturerInArray, TreeViewComponentMocks.genericManufacturerInArrayExpected],
      // array contains generic manufacturer with lower case (array not sorted)
      [
        TreeViewComponentMocks.genericManufacturerInArrayLowerCase,
        TreeViewComponentMocks.genericManufacturerInArrayExpected,
      ]
    )
    .it('test generic manufacturer placing', (manufacturers, expectedResult) => {
      spyOn(component as any, 'placeGenericManufacturer').and.callThrough();

      const result = (component as any).placeGenericManufacturer(manufacturers);

      expect(result).toEqual(expectedResult);
    });

  it('test on init', () => {
    (component as any).handlerService = service;
    spyOn(service, 'toggleWarning');
    store.setState({
      ...mockedState,
      TreeView: {
        ...mockedState.TreeView,
        manufacturers: TreeViewComponentMocks.storeData,
        noContent: false,
      },
    });

    expect(service.toggleWarning).toHaveBeenCalledTimes(1);
    expect(service.toggleWarning).toHaveBeenCalledWith(errorUtil.noDataWarning, true);
  });

  it('test on init close warning', () => {
    (component as any).handlerService = service;
    spyOn(service, 'toggleWarning');
    store.setState({
      ...mockedState,
      TreeView: {
        ...mockedState.TreeView,
        manufacturers: [],
        noContent: true,
      },
    });

    expect(service.toggleWarning).toHaveBeenCalledTimes(1);
    expect(service.toggleWarning).toHaveBeenCalledWith(errorUtil.noDataWarning);
  });

  it('test on init close warning when component is loading', () => {
    (component as any).handlerService = service;
    spyOn(service, 'toggleWarning');
    store.setState({
      ...mockedState,
      EditComponent: {
        ...mockedState.EditComponent,
        isComponentLoading: true,
      },
      TreeView: {
        ...mockedState.TreeView,
        manufacturers: [],
        noContent: true,
      },
    });

    expect(service.toggleWarning).toHaveBeenCalledTimes(1);
    expect(service.toggleWarning).toHaveBeenCalledWith(errorUtil.noDataWarning, true);
  });

  using
    .cases(
      [[], true],
      [
        [
          {
            id: 'id',
            name: 'name',
            productLineList: [],
          },
        ],
        true,
      ],
      [
        [
          {
            id: 'id',
            name: 'name',
            productLineList: [{ manufacturerId: 'id', id: 'plid', name: 'plname' }],
          },
        ],
        false,
      ]
    )
    .it('test No Product Lines', (manufacturers, expectedResult) => {
      component.manufacturers = manufacturers;

      const result = component.noProductLines();

      expect(result).toBe(expectedResult);
    });

  describe('onItemClick cases', () => {
    beforeEach(() => {
      spyOn(document, 'getElementsByClassName').and.returnValue(TreeViewComponentMocks.getCollectionMock);
      spyOn(component, 'selectItem').and.callFake(() => {});
      spyOn(TreeViewComponentMocks.elementMock.classList, 'add');
      spyOn(TreeViewComponentMocks.elementMock.classList, 'remove');
      spyOn(component, 'deselectElement').and.callFake(() => {
        component.selectedRowElement = undefined;
      });
    });

    afterEach(() => {
      TestBed.resetTestingModule();
    });

    using
      .cases(
        // click on manufacturer
        [TreeViewComponentMocks.clickOnManufacturer, TreeViewComponentMocks.clickOnManufacturerExpected],
        // select with enter on manufacturer
        [TreeViewComponentMocks.enterSelectManufacturer, TreeViewComponentMocks.enterSelectManufacturerExpected],
        // click on product line with no previous selected item
        [
          TreeViewComponentMocks.selectProductLineWithNoPreviousSelectedItem,
          TreeViewComponentMocks.selectProductLineWithNoPreviousSelectedItemExpected,
        ],
        // select on product line with a previous selected item
        [
          TreeViewComponentMocks.selectProductLineWithPreviousSelectedItem,
          TreeViewComponentMocks.selectProductLineWithPreviousSelectedItemExpected,
        ]
      )
      .it('test on item click event should select', (input, expectedResult) => {
        component.selectedRowElement = input.selectedItem;

        component.onItemClick(input.event);

        expect(TreeViewComponentMocks.elementMock.classList.remove).toHaveBeenCalledTimes(
          expectedResult.removeCssCalls
        );
        expect((component as any).isSelection).toEqual(expectedResult.isSelection);
        expect(component.deselectElement).toHaveBeenCalledTimes(expectedResult.deselectCalls);
        expect(component.selectedRowElement.itemData).toEqual(expectedResult.selection.itemData);
      });

    using
      .cases(
        // click on product line with no previous selected item
        [
          TreeViewComponentMocks.selectProductLineWithNoPreviousSelectedItem,
          TreeViewComponentMocks.selectProductLineWithNoPreviousSelectedItemExpected,
        ]
      )
      .it('test on item click event should select and remove previous selection', (input, expectedResult) => {
        component.selectedRowElement = input.selectedItem;

        component.onItemClick(input.event);

        expect(TreeViewComponentMocks.elementMock.classList.remove).toHaveBeenCalledTimes(
          expectedResult.removeCssCalls
        );
        expect((component as any).isSelection).toEqual(expectedResult.isSelection);
        expect(component.deselectElement).toHaveBeenCalledTimes(expectedResult.deselectCalls);
        expect(component.selectedRowElement.itemData).toEqual(expectedResult.selection.itemData);
      });

    using
      .cases(
        // select on same product line (deselection)
        [TreeViewComponentMocks.deselectEvent, TreeViewComponentMocks.deselectEventExpected]
      )
      .it('test on item click event should deselect', (input, expectedResult) => {
        component.selectedRowElement = input.selectedItem;
        spyOn(input.selectedItem.itemElement.classList, 'add');

        component.onItemClick(input.event);

        expect(input.selectedItem.itemElement.classList.add).toHaveBeenCalledTimes(expectedResult.addCssCalls);
        expect(TreeViewComponentMocks.elementMock.classList.remove).toHaveBeenCalledTimes(
          expectedResult.removeCssCalls
        );
        expect((component as any).isSelection).toEqual(expectedResult.isSelection);
        expect(component.deselectElement).toHaveBeenCalledTimes(expectedResult.deselectCalls);

        if (expectedResult.selection) {
          expect(component.selectedRowElement.itemData).toEqual(expectedResult.selection.itemData);
        } else {
          expect(component.selectedProductLine).toEqual(TreeViewComponentMocks.emptyProductLine);
        }
      });

    using
      .cases([
        TreeViewComponentMocks.clickOnManufacturerNoHTMLElement,
        TreeViewComponentMocks.clickOnManufacturerNoHTMLElementExpected,
      ])
      .it('test on item click with no query elements', (input, expectedResult) => {
        component.selectedRowElement = input.selectedItem;
        document.getElementsByClassName = jasmine.createSpy().and.returnValue(undefined);

        component.onItemClick(input.event);

        expect(TreeViewComponentMocks.elementMock.classList.remove).toHaveBeenCalledTimes(
          expectedResult.removeCssCalls
        );
        expect((component as any).isSelection).toEqual(expectedResult.isSelection);
        expect(component.deselectElement).toHaveBeenCalledTimes(expectedResult.deselectCalls);
        expect(component.selectedRowElement.itemData).toEqual(expectedResult.selection.itemData);
      });
  });

  describe('onItemExpanded cases', () => {
    afterEach(() => {
      TestBed.resetTestingModule();
    });

    using
      .cases(
        [TreeViewComponentMocks.selectGenericManufacturer, TreeViewComponentMocks.genericManufacturerEvent, {}],
        [
          TreeViewComponentMocks.selectNonGenericManufacturer,
          TreeViewComponentMocks.nongenericManufacturerEvent,
          TreeViewComponentMocks.nongenericManufacturerParameters,
        ]
      )
      .it(
        'test sending gainsight, data according to specific manufacturer',
        (input, expectedEvent, expectedParameters) => {
          const aptrinsicService = (component as any).aptrinsicService;

          spyOn(aptrinsicService, 'aptrinsicTrack');

          component.onItemExpanded(input);

          expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledTimes(1);
          expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(expectedEvent, expectedParameters);
        }
      );
  });

  // Test if deselection is made when component items list changes
  using
    .cases(
      // [TreeViewComponentMocks.manufacturers[0].productLineList[0], 1],
      [undefined, 0]
    )
    .it('test items change event', (selectedProductLine, deselectCalls) => {
      component.selectedRowElement = selectedProductLine;
      spyOn(component, 'deselectElement');

      component.onItemsChange();

      expect(component.deselectElement).toHaveBeenCalledTimes(deselectCalls);
    });

  // Test deselection when search value changes
  using
    .cases(
      [TreeViewComponentMocks.itemWithoutSelection, 1],
      [TreeViewComponentMocks.itemWithSelection, 0],
      [TreeViewComponentMocks.itemWithUndefinedSelectedItem, 0]
    )
    .it('test search value changed event', (input, deselectCalls) => {
      component.selectedRowElement = input.selectedItem;
      (component as any).isSelection = input.isSelection;
      spyOn(component, 'deselectElement');

      component.onSearchValueChange();

      expect(component.deselectElement).toHaveBeenCalledTimes(deselectCalls);
    });

  // Test if selection is made when there's 1 item in list
  it('test select last', () => {
    spyOn(TreeViewComponentMocks.elementMock, 'getElementsByClassName').and.returnValue(
      TreeViewComponentMocks.getCollectionMock
    );

    spyOn(document, 'getElementsByClassName').and.returnValue(TreeViewComponentMocks.getCollectionMock);

    component.selectLast();

    expect(component.selectedRowElement).toEqual({
      itemElement: TreeViewComponentMocks.getCollectionMock.item(),
    });
  });

  // Test events when treeview list is rendered
  using
    .cases(
      // no item is selected
      [TreeViewComponentMocks.noItemSelected, TreeViewComponentMocks.noItemSelectedExpected],
      // item is selected
      [TreeViewComponentMocks.itemSelected, TreeViewComponentMocks.itemSelectedExpected],
      // item is selected by id
      [TreeViewComponentMocks.itemSelectedById, TreeViewComponentMocks.itemSelectedByIdExpected]
    )
    .it('test on item rendered event', (input, expectedResult) => {
      component.selectedRowElement = input.selectedItem;
      component.selectedProductLine = {
        id: input.selectedItemId,
        manufacturerId: '',
        name: '',
      };
      (component as any).isSelection = true;
      spyOn(input.event.itemElement.classList, 'add');

      component.onItemRendered(input.event);

      expect(input.event.itemElement.classList.add).toHaveBeenCalledTimes(expectedResult.classListAddCalls);
      expect(component.selectedRowElement).toEqual(expectedResult.selectedItem);
      expect(component.selectedProductLine.id).toEqual(expectedResult.selectedItemId);
      expect((component as any).isSelection).toEqual(expectedResult.isSelection);
    });

  describe('deselectElement cases', () => {
    afterEach(() => {
      TestBed.resetTestingModule();
    });

    const checkSelectionIsEmpty = () => {
      expect(component.selectedRowElement).toEqual(undefined);
      expect(component.selectedProductLine).toEqual(component.emptyProductLine);
    };

    using
      .cases(
        // deselection with event and parent
        TreeViewComponentMocks.deselectionWithEventAndParent
      )
      .it('test deselect element with parent and selected item', (input) => {
        let eventSpy;
        let eventParentSpy;

        eventSpy = spyOn(input.event.itemElement.classList, 'remove');
        (document.createElement(TreeViewComponentMocks.divElement) as Element).appendChild(input.event.itemElement);
        eventParentSpy = spyOn(input.event.itemElement.parentElement.classList, 'remove');

        component.deselectElement(input.event);

        expect(eventSpy).toHaveBeenCalledTimes(1);
        expect(eventParentSpy).toHaveBeenCalledTimes(1);
        checkSelectionIsEmpty();
      });

    using
      .cases(
        // deselection with event and no parent
        TreeViewComponentMocks.deselectionWithEventAndWithoutParent
      )
      .it('test deselect with event and without parent', (input) => {
        let eventSpy;
        eventSpy = spyOn(input.event.itemElement.classList, 'remove');

        component.selectedRowElement = input.selectedItem;

        component.deselectElement(input.event);

        expect(eventSpy).toHaveBeenCalledTimes(1);
        checkSelectionIsEmpty();
      });

    using
      .cases(
        // deselection without event and with parent
        TreeViewComponentMocks.deselectionWithoutEventAndWithParent
      )
      .it('test deselect without event and with parent', (input) => {
        let selectedItemSpy;
        let selectedItemParentSpy;

        selectedItemSpy = spyOn(input.selectedItem.itemElement.classList, 'remove');
        (document.createElement(TreeViewComponentMocks.divElement) as Element).appendChild(
          input.selectedItem.itemElement
        );
        selectedItemParentSpy = spyOn(input.selectedItem.itemElement.parentElement.classList, 'remove');

        component.selectedRowElement = input.selectedItem;

        component.deselectElement(input.event);

        expect(selectedItemSpy).toHaveBeenCalledTimes(1);
        expect(selectedItemParentSpy).toHaveBeenCalledTimes(1);
        checkSelectionIsEmpty();
      });

    using
      .cases(TreeViewComponentMocks.deselectionWithoutEventAndWithoutParent)
      .it('test deselect without event and parent', (input) => {
        let selectedItemSpy;
        selectedItemSpy = spyOn(input.selectedItem.itemElement.classList, 'remove');
        component.selectedRowElement = input.selectedItem;

        component.deselectElement(input.event);

        expect(selectedItemSpy).toHaveBeenCalledTimes(1);
        checkSelectionIsEmpty();
      });

    using
      .cases(
        // deselection with no event and no selected item
        TreeViewComponentMocks.deselectionWithNoEventAndNoSelectedItem
      )
      .it('test deselection with no selected element and no event', (input) => {
        component.selectedRowElement = input.selectedItem;

        component.deselectElement(input.event);

        checkSelectionIsEmpty();
      });

    using
      .cases(
        [{ id: 'id', manufacturerId: 'manufacturerId' }, 1],
        [{ id: undefined, manufacturerId: 'manufacturerId' }, 0]
      )
      .it('onContentReady', (selectedProductLine, expanditemCalledTimes) => {
        component.selectedProductLine = selectedProductLine;
        const event = {
          component: {
            expandItem(param: string) {
              return param;
            },
          },
        };

        spyOn(event.component, 'expandItem').and.callThrough();

        component.onContentReady(event);

        expect(event.component.expandItem).toHaveBeenCalledTimes(expanditemCalledTimes);
      });

    using
      .cases(
        [undefined, true, 0],
        [
          UserConfig.UseTopazV3
            ? {
                product: {
                  manufacturerName: 'invalid_manufacturer',
                },
              }
            : {
                attributeSets: {
                  item: { data: { manufacturer: 'invalid_manufacturer' } },
                },
              },
          false,
          0,
        ],
        [
          UserConfig.UseTopazV3
            ? {
                product: {
                  manufacturerName: 'manufacturer_2',
                  line: 'invalid_productline',
                },
              }
            : {
                attributeSets: {
                  item: {
                    data: {
                      manufacturer: 'manufacturer_2',
                      productLine: 'invalid_productline',
                    },
                  },
                },
              },
          false,
          0,
        ],
        [
          UserConfig.UseTopazV3
            ? {
                product: {
                  manufacturerName: 'manufacturer_2',
                  line: 'pls_3',
                },
              }
            : {
                attributeSets: {
                  item: {
                    data: { manufacturer: 'manufacturer_2', productLine: 'pls_3' },
                  },
                },
              },
          false,
          1,
        ]
      )
      .it('preselectProductLine', (editComponent, isComponentLoading, selectItemCalledTimes) => {
        spyOn(component, 'selectItem').and.callFake(() => {});
        store.setState({ ...mockedState, EditComponent: { editComponent, isComponentLoading } });
        component.manufacturers = TreeViewComponentMocks.manufacturers;

        component.preselectProductLine();

        expect(component.selectItem).toHaveBeenCalledTimes(selectItemCalledTimes);
      });
  });

  using
    .cases(
      [TreeViewComponentMocks.treeViewFocusStateEnabledItems, true],
      [TreeViewComponentMocks.treeViewFocusStateDisabledItems, false]
    )
    .it('test set treeView focus state', (items, expectedResult) => {
      const treeViewMock = new DxTreeViewTestDoubleComponent();
      spyOn(document, 'getElementsByClassName').and.returnValue(items);

      component.setTreeViewFocusState(treeViewMock);

      expect(treeViewMock.focusStateEnabled).toEqual(expectedResult);
    });
});
