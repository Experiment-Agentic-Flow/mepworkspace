/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick
} from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { TranslateModule } from '@ngx-translate/core';
import { using } from 'jasmine-test-cases';
import { TreeViewComponent } from './tree-view.component';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { of } from 'rxjs';
import { keyEvent } from '@contentselectorworkspacenew/es/util';
import { TreeViewComponentMocks } from './tree-view.component.mocks';
import {
  Directive,
  ContentChild,
  CUSTOM_ELEMENTS_SCHEMA,
  Input
} from '@angular/core';
import { TreeViewDirective } from 'libs/es/util/src/lib/app-tree-view.directive';

@Directive({
  selector: '[appTreeViewDirective]',
  exportAs: 'appTreeViewDirective'
})
export class TreeViewStubDirective {
  constructor() {}
  //  @ContentChild(DxTreeViewTestDoubleComponent, { static: false })
  //treeView = jasmine.createSpy('treeView').and.returnValue(null);
  // selectedItemId: string;
  // selectLast(): void {}
  // deselectElement(): void {}

  @Input() treeView;
  @Input() selectedItem;
  @Input() selectedItemId;
  private isSelection = false;
}

fdescribe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let service: ErrorHandlerService;
  let spyUse: jasmine.Spy;
  let translate: TranslateService;
  let directive: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [TreeViewComponent, TreeViewStubDirective],
      imports: [
        SharedLoadingScreenModule,
        HttpClientTestingModule,
        SharedDevextremeTestDoublesModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: Store, useValue: TreeViewComponentMocks.store },
        UtilsService,
        ErrorHandlerService
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;

    service = TestBed.get(ErrorHandlerService);
    fixture.detectChanges();
    translate = TestBed.get(TranslateService);
    spyUse = spyOn(translate, 'use');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  fit('should initialize', () => {
    expect(component.treeViewDirective).toBeTruthy();
  });

  using
    .cases(
      // deselect
      [
        { itemData: TreeViewComponentMocks.productLine },
        TreeViewComponentMocks.deselectItem
      ],
      // clicking on a manufacturer
      [
        {
          itemData: {
            ...TreeViewComponentMocks.productLine,
            productLineList: ['mock']
          }
        },
        TreeViewComponentMocks.clickOnManufacturerItem
      ],
      // select
      [
        { itemData: { ...TreeViewComponentMocks.productLine, id: '2' } },
        TreeViewComponentMocks.selectItem
      ]
    )
    .it('test select item event', (event, expectedResult) => {
      spyOn((component as any).filtersStore, 'dispatch');
      spyOn(component, 'selectItem').and.callThrough();
      component.searchValue = 'test';
      component.selectedProductLine = TreeViewComponentMocks.productLine;

      component.selectItem(event);

      expect(component.searchValue).toEqual(expectedResult.searchValue);
      expect(component.selectedProductLine).toEqual(
        expectedResult.selectedProductLine
      );
      expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
        expectedResult.callTimes
      );
    });

  using
    .cases(
      // try to select with no searchValue on losing focus with 1 productline in list
      [
        TreeViewComponentMocks.noSearchValueFocus,
        TreeViewComponentMocks.noSearchValueFocusExpected
      ],
      // try to select with searchValue and 1 result
      [
        TreeViewComponentMocks.searchValueOneResult,
        TreeViewComponentMocks.searchValueOneResultExpected
      ],
      // try to select on enter with no searchValue and 1 productLine in list
      [
        TreeViewComponentMocks.noSearchValueNoFocus,
        TreeViewComponentMocks.noSearchValueNoFocusExpected
      ],

      // try to select with no matching productLines
      [
        TreeViewComponentMocks.searchValueNoMatch,
        TreeViewComponentMocks.searchValueNoMatchExpected
      ]
    )
    .it('test if selection is made', (input, expectedResult) => {
      spyOn(component.treeViewDirective, 'selectLast').and.callThrough();
      spyOn(component, 'selectItem').and.callThrough();
      component.manufacturers = input.manufacturers;
      component.searchValue = input.searchValue;

      if (input.focusOut) {
        component.tryToSelect(input.focusOut);
      } else {
        component.tryToSelect();
      }

      expect(component.treeViewDirective.selectLast).toHaveBeenCalledTimes(
        expectedResult.selectLastCall
      );
      expect(component.selectItem).toHaveBeenCalledTimes(
        expectedResult.selectItemCall
      );
      expect(component.treeViewDirective.selectedItemId).toEqual(
        expectedResult.selectedId
      );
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

      expect(input.element.nextElementSibling.focus).toHaveBeenCalledTimes(
        expectedResult
      );
    });

  using
    .cases(
      // event is invalid type
      [
        { event: undefined },
        { deselectionCalls: 0, passFocusCall: 0, searchValue: '' }
      ],
      // deselect without focus pass
      [
        { event: { type: 'click' }, value: 'test' },
        { deselectionCalls: 1, passFocusCall: 0, searchValue: 'test' }
      ],
      // deselect with focus pass
      [
        { event: { type: keyEvent.KeyUp }, value: 'test' },
        { deselectionCalls: 1, passFocusCall: 1, searchValue: 'test' }
      ]
    )
    .it('text on remove event', (input, expectedResult) => {
      spyOn(component.treeViewDirective, 'deselectElement');
      spyOn(component, 'passFocus');

      component.onRemove(input);

      expect(component.searchValue).toEqual(expectedResult.searchValue);
      expect(component.treeViewDirective.deselectElement).toHaveBeenCalledTimes(
        expectedResult.deselectionCalls
      );
      expect(component.passFocus).toHaveBeenCalledTimes(
        expectedResult.passFocusCall
      );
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

      length: 1
    };

    spyOn(document, 'getElementById').and.returnValue(dummyElement);
    spyOn(dummyElement, 'getElementsByClassName').and.returnValue(
      dummyHTMLCollection
    );
    spyOn(dummyElement, 'focus').and.callFake(() => {});

    component.passFocus();
    tick(11);
    fixture.detectChanges();

    expect(window.setTimeout).toHaveBeenCalledTimes(1);
    expect(document.getElementById).toHaveBeenCalledTimes(1);
    expect(dummyElement.getElementsByClassName).toHaveBeenCalledTimes(1);
    expect(dummyElement.focus).toHaveBeenCalledTimes(1);
  }));

  it('test if selected ProductLine is emptied when list values change', () => {
    component.selectedProductLine = TreeViewComponentMocks.productLine;
    spyOn(component, 'resetList').and.callThrough();

    component.resetList();

    expect(component.selectedProductLine).toEqual(
      TreeViewComponentMocks.emptyProductLine
    );
  });

  using
    .cases(
      // no manufacturers
      [[], []],
      // no generic manufacturer in array
      [
        TreeViewComponentMocks.noGenericManufacturerInArray,
        TreeViewComponentMocks.noGenericManufacturerInArrayExpected
      ],
      // array contains generic manufacturer (array already sorted)
      [
        TreeViewComponentMocks.genericManufacturerInSortedArray,
        TreeViewComponentMocks.genericManufacturerInSortedArrayExpected
      ],
      // array contains generic manufacturer (array not sorted)
      [
        TreeViewComponentMocks.genericManufacturerInArray,
        TreeViewComponentMocks.genericManufacturerInArrayExpected
      ]
    )
    .it(
      'test generic manufacturer placing',
      (manufacturers, expectedResult) => {
        spyOn(component as any, 'placeGenericManufacturer').and.callThrough();

        const result = (component as any).placeGenericManufacturer(
          manufacturers
        );

        expect(result).toEqual(expectedResult);
      }
    );

  using
    .cases(
      // store has data
      [TreeViewComponentMocks.storeData, false],
      // store returns no data
      [[], true]
    )
    .it('test on init', (storeManufacturers, storeNoContent) => {
      (component as any).handlerService = service;
      spyOn(service, 'noDataError');
      spyOn(service, 'noDisplayDataWarning');
      (component as any).productsStore = {
        pipe() {
          return of({
            manufacturers: storeManufacturers,
            noContent: storeNoContent
          });
        },
        dispatch() {}
      };

      component.ngOnInit();

      expect(service.noDataError).toHaveBeenCalledTimes(storeNoContent ? 1 : 0);
      expect(service.noDisplayDataWarning).toHaveBeenCalledTimes(
        storeNoContent ? 0 : 1
      );
    });

  using
    .cases(
      [[], true],
      [
        [
          {
            id: 'id',
            name: 'name',
            productLineList: []
          }
        ],
        true
      ],
      [
        [
          {
            id: 'id',
            name: 'name',
            productLineList: [
              { manufacturerId: 'id', id: 'plid', name: 'plname' }
            ]
          }
        ],
        false
      ]
    )
    .it('test No Product Lines', (manufacturers, expectedResult) => {
      component.manufacturers = manufacturers;

      const result = component.noProductLines();

      expect(result).toBe(expectedResult);
    });
});
