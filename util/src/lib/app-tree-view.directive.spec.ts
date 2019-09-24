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
import { TranslateModule } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { UtilsService, treeViewNodeLeaf, treeViewItem } from '..';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { of } from 'rxjs';
import DevExpress from 'devextreme/bundles/dx.all';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import { eventType, selectedClassName } from './util-data';

describe('TreeViewDirective', () => {
  const divElement = 'div';
  const manufacturersMock = [
    {
      id: 'manufacturer_1',
      name: 'ManufacturerMock_1',
      productLineList: [
        { id: 'pls_1', manufacturerId: 'manufacturer_1', name: 'plsMock_1' },
        { id: 'pls_2', manufacturerId: 'manufacturer_1', name: 'plsMock_2' }
      ]
    },
    {
      id: 'manufacturer_2',
      name: 'ManufacturerMock_2',
      productLineList: [
        { id: 'pls_3', manufacturerId: 'manufacturer_2', name: 'plsMock_3' }
      ]
    }
  ];

  const elementMock = document.createElement(divElement) as Element;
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
        TranslateModule.forRoot()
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
            dispatch() {}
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

    treeDirective.treeView.items = manufacturersMock as Array<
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
    .cases([manufacturersMock[0].productLineList[0], 1], [undefined, 0])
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
      [
        {
          selectedItem: manufacturersMock[0].productLineList[0],
          isSelection: false
        },
        1
      ],
      [
        {
          selectedItem: manufacturersMock[0].productLineList[0],
          isSelection: true
        },
        0
      ],
      [{ selectedItem: undefined, isSelection: false }, 0]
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
        {
          event: {
            itemData: manufacturersMock[0].productLineList[0],
            itemElement: elementMock
          },
          selectedItem: undefined,
          selectedItemId: undefined
        },
        {
          classListAddCalls: 0,
          selectedItem: undefined,
          selectedItemId: undefined,
          isSelection: true
        }
      ],
      // item is selected
      [
        {
          event: {
            itemData: manufacturersMock[0].productLineList[0],
            itemElement: elementMock
          },
          selectedItem: {
            itemData: manufacturersMock[0].productLineList[0],
            itemElement: elementMock
          },
          selectedItemId: undefined
        },
        {
          classListAddCalls: 1,
          selectedItem: {
            itemData: manufacturersMock[0].productLineList[0],
            itemElement: elementMock
          },
          selectedItemId: undefined,
          isSelection: false
        }
      ],
      // item is selected by id
      [
        {
          event: {
            itemData: manufacturersMock[0].productLineList[0],
            itemElement: elementMock
          },
          selectedItem: undefined,
          selectedItemId: manufacturersMock[0].productLineList[0].id
        },
        {
          classListAddCalls: 1,
          selectedItem: {
            itemData: manufacturersMock[0].productLineList[0],
            itemElement: elementMock
          },
          selectedItemId: undefined,
          isSelection: false
        }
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
        {
          event: {
            node: { expanded: false, key: elementMock.id },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          },
          selectedItem: {
            itemData: manufacturersMock[0].productLineList[1],
            itemElement: elementMock
          }
        },
        {
          addCssCalls: 0,
          removeCssCalls: 1,
          deselectCalls: 0,
          isSelection: false,
          selection: {
            itemData: manufacturersMock[0].productLineList[1],
            itemElement: elementMock
          }
        }
      ],
      // select with enter on manufacturer
      [
        {
          event: {
            node: { expanded: true, key: elementMock.id },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0],
            event: { type: 'enter' },
            itemElement: elementMock
          },
          selectedItem: {
            itemData: manufacturersMock[0].productLineList[1],
            itemElement: elementMock
          }
        },
        {
          addCssCalls: 0,
          removeCssCalls: 0,
          isSelection: false,
          deselectCalls: 0,
          selection: {
            itemData: manufacturersMock[0].productLineList[1],
            itemElement: elementMock
          }
        }
      ],
      // click on product line with no previous selected item
      [
        {
          event: {
            node: { expanded: true, key: elementMock.id },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          },
          selectedItem: undefined
        },
        {
          addCssCalls: 0,
          removeCssCalls: 0,
          isSelection: true,
          deselectCalls: 0,
          selection: {
            node: { expanded: true, key: elementMock.id },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          }
        }
      ],
      // select on product line with a previous selected item
      [
        {
          event: {
            node: {
              expanded: true,
              key: manufacturersMock[0].productLineList[0]
            },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          },
          selectedItem: {
            node: {
              expanded: true,
              key: manufacturersMock[0].productLineList[1]
            },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[1],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          }
        },
        {
          addCssCalls: 0,
          removeCssCalls: 0,
          isSelection: true,
          deselectCalls: 1,
          selection: {
            node: {
              expanded: true,
              key: manufacturersMock[0].productLineList[0]
            },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          }
        }
      ],
      // select on same product line (deselection)
      [
        {
          event: {
            node: {
              expanded: true,
              key: manufacturersMock[0].productLineList[0]
            },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          },
          selectedItem: {
            node: {
              expanded: true,
              key: manufacturersMock[0].productLineList[0]
            },
            component: { expandItem: () => {}, collapseItem: () => {} },
            itemData: manufacturersMock[0].productLineList[0],
            event: { type: eventType.DxClick },
            itemElement: elementMock
          }
        },
        {
          addCssCalls: 0,
          removeCssCalls: 0,
          isSelection: false,
          deselectCalls: 1,
          selection: undefined
        }
      ],
      // no treview case
      [
        {
          event: {
            event: { type: eventType.DxClick }
          },
          selectedItem: undefined,
          noTreeView: true
        },
        {
          addCssCalls: 0,
          removeCssCalls: 0,
          isSelection: false,
          deselectCalls: 0,
          selection: undefined
        }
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
      [
        {
          event: { itemElement: document.createElement(divElement) as Element },
          selectedItem: undefined,
          eventParent: undefined,
          selectedItemParent: undefined
        }
      ],
      // deselection with event and parent
      [
        {
          event: { itemElement: document.createElement(divElement) as Element },
          selectedItem: undefined,
          eventParent: document.createElement(divElement) as Element,
          selectedItemParent: undefined
        }
      ],
      // deselection without event and with parent
      [
        {
          event: undefined,
          selectedItem: {
            itemElement: document.createElement(divElement) as Element
          },
          eventParent: undefined,
          selectedItemParent: document.createElement(divElement) as Element
        }
      ],
      // deselection without event and without parent
      [
        {
          event: undefined,
          selectedItem: {
            itemElement: document.createElement(divElement) as Element
          },
          eventParent: undefined,
          selectedItemParent: undefined
        }
      ],
      // deselection with no event and no selected item
      [
        {
          event: undefined,
          selectedItem: undefined,
          eventParent: undefined,
          selectedItemParent: undefined
        }
      ]
    )
    .it('test deselect element', input => {
      let eventSpy;
      let eventParentSpy;
      let selectedItemSpy;
      let selectedItemParentSpy;
      if (input.event) {
        eventSpy = spyOn(input.event.itemElement.classList, 'remove');
        if (input.eventParent) {
          (document.createElement(divElement) as Element).appendChild(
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
          (document.createElement(divElement) as Element).appendChild(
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
        expect(eventSpy).toHaveBeenCalled();
        if (input.eventParent) {
          expect(eventParentSpy).toHaveBeenCalled();
        }
      }
      if (input.selectedItem) {
        expect(selectedItemSpy).toHaveBeenCalled();
        if (input.selectedItemParent) {
          expect(selectedItemParentSpy).toHaveBeenCalled();
        }
      }
    });
});
