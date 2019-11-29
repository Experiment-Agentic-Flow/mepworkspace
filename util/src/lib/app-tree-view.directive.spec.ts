/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TreeViewDirective } from './app-tree-view.directive';
import { TreeViewComponent } from '../../../element-selector-shell/src/lib/tree-view/tree-view.component';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import {
  DxTreeViewModule,
  DxTooltipModule,
  DxTextBoxModule
} from 'devextreme-angular';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { UtilsService } from '..';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { of } from 'rxjs';
import DevExpress from 'devextreme/bundles/dx.all';
import { using } from 'jasmine-test-cases';
import { selectedClassName } from './util-data';
import { AppTreeViewDirectiveMocks } from './app-tree-view.directive.mocks';

describe('TreeViewDirective', () => {
  const elementMock = document.createElement(AppTreeViewDirectiveMocks.divElement) as Element;
  const collectionMock: HTMLCollectionOf<Element> = {
    ...[
      {
        ...elementMock,
        getElementsByClassName: () => {
          return {};
        }
      }
    ],
    item: () => {
      return elementMock;
    },
    namedItem: () => {
      return elementMock;
    }
  };

  let treeDirective: TreeViewDirective;
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TreeViewComponent, TreeViewDirective],
      imports: [
        DxTreeViewModule,
        SharedLoadingScreenModule,
        HttpClientTestingModule,
        DxTooltipModule,
        DxTextBoxModule,
        TranslocoTestingModule
      ],
      providers: [
        {
          provide: Store,
          useValue: {
            pipe() {
              return of({
                manufacturers: []
              });
            },
            dispatch() { }
          }
        },
        UtilsService,
        ErrorHandlerService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    treeDirective = component.treeViewDirective;

    treeDirective.treeView.items = AppTreeViewDirectiveMocks.manufacturers as Array<
      DevExpress.ui.dxTreeViewItem
    >;

    elementMock.classList.remove(selectedClassName);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(treeDirective).toBeTruthy();
  });

  // Test if deselection is made when component items list changes
  using
    .cases(
      [AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0], 1],
      [undefined, 0]
    )
    .it('test items change event', (selectedItem, deselectCalls) => {
      treeDirective.selectedItem = selectedItem;
      spyOn(treeDirective, 'deselectElement');

      treeDirective.onItemsChange();

      expect(treeDirective.deselectElement).toHaveBeenCalledTimes(
        deselectCalls
      );
    });

  using
    .cases(
      [AppTreeViewDirectiveMocks.itemWithoutSelection, 1],
      [AppTreeViewDirectiveMocks.itemWithSelection, 0],
      [AppTreeViewDirectiveMocks.itemWithUndefinedSelectedItem, 0]
    )
    .it('test search value changed event', (input, deselectCalls) => {
      treeDirective.selectedItem = input.selectedItem;
      (treeDirective as any).isSelection = input.isSelection;
      spyOn(treeDirective, 'deselectElement');

      treeDirective.onSearchValueChange();

      expect(treeDirective.deselectElement).toHaveBeenCalledTimes(
        deselectCalls
      );
    });

  it('test select last', () => {
    spyOn(elementMock, 'getElementsByClassName').and.returnValue(
      collectionMock
    );

    spyOn(document, 'getElementsByClassName').and.returnValue(collectionMock);

    treeDirective.selectLast();

    expect(treeDirective.selectedItem).toEqual({
      itemElement: collectionMock.item(0)
    });
  });

  using
    .cases(
      // no item is selected
      [
        AppTreeViewDirectiveMocks.noItemSelected,
        AppTreeViewDirectiveMocks.noItemSelectedExpected
      ],
      // item is selected
      [
        AppTreeViewDirectiveMocks.itemSelected,
        AppTreeViewDirectiveMocks.itemSelectedExpected
      ],
      // item is selected by id
      [
        AppTreeViewDirectiveMocks.itemSelectedById,
        AppTreeViewDirectiveMocks.itemSelectedByIdExpected
      ]
    )
    .it('test on item rendered event', (input, expectedResult) => {
      treeDirective.selectedItem = input.selectedItem;
      treeDirective.selectedItemId = input.selectedItemId;
      (treeDirective as any).isSelection = true;
      spyOn(input.event.itemElement.classList, 'add');

      treeDirective.onItemRendered(input.event);

      expect(input.event.itemElement.classList.add).toHaveBeenCalledTimes(
        expectedResult.classListAddCalls
      );
      expect(treeDirective.selectedItem).toEqual(expectedResult.selectedItem);
      expect(treeDirective.selectedItemId).toEqual(
        expectedResult.selectedItemId
      );
      expect((treeDirective as any).isSelection).toEqual(
        expectedResult.isSelection
      );
    });

  using
    .cases(
      // click on manufacturer
      [
        AppTreeViewDirectiveMocks.clickOnManufacturer,
        AppTreeViewDirectiveMocks.clickOnManufacturerExpected
      ],
      // select with enter on manufacturer
      [
        AppTreeViewDirectiveMocks.enterSelectManufacturer,
        AppTreeViewDirectiveMocks.enterSelectManufacturerExpected
      ],
      // click on product line with no previous selected item
      [
        AppTreeViewDirectiveMocks.selectProductLineWithNoPreviousSelectedItem,
        AppTreeViewDirectiveMocks.selectProductLineWithNoPreviousSelectedItemExpected
      ],
      // select on product line with a previous selected item
      [
        AppTreeViewDirectiveMocks.selectProductLineWithPreviousSelectedItem,
        AppTreeViewDirectiveMocks.selectProductLineWithPreviousSelectedItemExpected
      ],
      // select on same product line (deselection)
      [
        AppTreeViewDirectiveMocks.deselectEvent,
        AppTreeViewDirectiveMocks.deselectEventExpected
      ],
      // no treview case
      [
        AppTreeViewDirectiveMocks.noTreeView,
        AppTreeViewDirectiveMocks.noTreeViewExpected
      ]
    )
    .it('test on item click event', (input, expectedResult) => {
      if (input.noTreeView) {
        treeDirective.treeView = undefined;
      }
      treeDirective.selectedItem = input.selectedItem;
      spyOn(document, 'getElementsByClassName').and.returnValue(collectionMock);
      spyOn(elementMock.classList, 'add');
      spyOn(elementMock.classList, 'remove');
      spyOn(treeDirective, 'deselectElement').and.callFake(() => {
        treeDirective.selectedItem = undefined;
      });

      treeDirective.onItemClick(input.event);

      if (input.selectedItem && input.selectedItem.classList) {
        expect(
          input.selectedItem.itemElement.classList.add
        ).toHaveBeenCalledTimes(expectedResult.addCssCalls);
      }
      expect(elementMock.classList.remove).toHaveBeenCalledTimes(
        expectedResult.removeCssCalls
      );
      expect((treeDirective as any).isSelection).toEqual(
        expectedResult.isSelection
      );
      expect(treeDirective.deselectElement).toHaveBeenCalledTimes(
        expectedResult.deselectCalls
      );
      if (expectedResult.selection) {
        expect(treeDirective.selectedItem.itemData).toEqual(
          expectedResult.selection.itemData
        );
      } else {
        expect(treeDirective.selectedItem).toEqual(expectedResult.selection);
      }
    });

  using
    .cases(
      // deselection with event and no parent
      AppTreeViewDirectiveMocks.deselectionWithEventAndWithoutParent,
      // deselection with event and parent
      AppTreeViewDirectiveMocks.deselectionWithEventAndParent,
      // deselection without event and with parent
      AppTreeViewDirectiveMocks.deselectionWithoutEventAndWithParent,
      // deselection without event and without parent
      AppTreeViewDirectiveMocks.deselectionWithoutEventAndWithoutParent,
      // deselection with no event and no selected item
      AppTreeViewDirectiveMocks.deselectionWithNoEventAndNoSelectedItem
    )
    .it('test deselect element', input => {
      let eventSpy;
      let eventParentSpy;
      let selectedItemSpy;
      let selectedItemParentSpy;
      if (input.event) {
        eventSpy = spyOn(input.event.itemElement.classList, 'remove');
        if (input.eventParent) {
          (document.createElement(AppTreeViewDirectiveMocks.divElement) as Element).appendChild(
            input.event.itemElement
          );
          eventParentSpy = spyOn(
            input.event.itemElement.parentElement.classList,
            'remove'
          );
        }
      }
      if (input.selectedItem) {
        selectedItemSpy = spyOn(
          input.selectedItem.itemElement.classList,
          'remove'
        );
        if (input.selectedItemParent) {
          (document.createElement(AppTreeViewDirectiveMocks.divElement) as Element).appendChild(
            input.selectedItem.itemElement
          );
          selectedItemParentSpy = spyOn(
            input.selectedItem.itemElement.parentElement.classList,
            'remove'
          );
        }
      }
      treeDirective.selectedItem = input.selectedItem;

      treeDirective.deselectElement(input.event);

      expect(treeDirective.selectedItem).toEqual(undefined);
      expect(treeDirective.selectedItemId).toEqual(undefined);

      if (input.event) {
        expect(eventSpy).toHaveBeenCalledTimes(1);
        if (input.eventParent) {
          expect(eventParentSpy).toHaveBeenCalledTimes(1);
        }
      }
      if (input.selectedItem) {
        expect(selectedItemSpy).toHaveBeenCalledTimes(1);
        if (input.selectedItemParent) {
          expect(selectedItemParentSpy).toHaveBeenCalledTimes(1);
        }
      }
    });
});
