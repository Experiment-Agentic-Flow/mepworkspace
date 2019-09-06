/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { using } from 'jasmine-test-cases';
import { TreeViewComponent } from './tree-view.component';
import {
  DxTreeViewModule,
  DxTooltipModule,
  DxTextBoxModule
} from 'devextreme-angular';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { of } from 'rxjs';
import {
  ProductLine,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { TreeViewDirective } from 'libs/es/util/src/lib/app-tree-view.directive';

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;

  const storeMock = {
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    dispatch() {}
  };

  const productLineMock = {
    id: 'test',
    manufacturerId: '1',
    name: 'TestProduct'
  };

  const filterItemMock = {
    id: 'testItem',
    name: 'Test Item'
  };

  const emptyProductLine: ProductLine = {
    id: '',
    manufacturerId: '',
    name: ''
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TreeViewComponent, TreeViewDirective],
      imports: [
        DxTreeViewModule,
        SharedLoadingScreenModule,
        HttpClientTestingModule,
        DxTooltipModule,
        DxTextBoxModule
      ],
      providers: [
        { provide: Store, useValue: storeMock },
        UtilsService,
        ErrorHandlerService
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize', () => {
    expect(component.treeViewDirective).toBeTruthy();
    expect(component.manufacturersSubscription).toBeTruthy();
    expect(component.loadingScreenSubscription).toBeTruthy();
  });

  using
    .cases(
      // deselect
      [
        { itemData: productLineMock },
        {
          searchValue: '',
          selectedProductLine: emptyProductLine,
          callTimes: 1
        }
      ],
      // clicking on a manufacturer
      [
        { itemData: { ...productLineMock, productLineList: ['mock'] } },
        {
          searchValue: 'test',
          selectedProductLine: productLineMock,
          callTimes: 0
        }
      ],
      // select
      [
        { itemData: { ...productLineMock, id: '2' } },
        {
          searchValue: '',
          selectedProductLine: { ...productLineMock, id: '2' },
          callTimes: 1
        }
      ]
    )
    .it('test select item event', (event, expectedResult) => {
      spyOn((component as any).filtersStore, 'dispatch');
      spyOn(component, 'selectItem').and.callThrough();
      component.searchValue = 'test';
      component.selectedProductLine = productLineMock;

      component.selectItem(event);

      expect(component.searchValue).toEqual(expectedResult.searchValue);
      expect(component.selectedProductLine).toEqual(
        expectedResult.selectedProductLine
      );
      expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
        expectedResult.callTimes
      );
    });

  // it('test if selection is reset', () => {
  //   spyOn(component, 'selectItem');

  //   component.resetSelection();

  //   expect(component.selectItem).toHaveBeenCalledWith({
  //     itemData: { id: undefined }
  //   });
  // });

  using
    .cases(
      // try to select on enter with no searchValue and 1 productLine in list
      [
        {
          searchValue: '',
          manufacturers: [
            { ...filterItemMock, productLineList: [productLineMock] }
          ] as Manufacturer[],
          focusOut: false
        },
        {
          selectLastCall: 1,
          selectedId: productLineMock.id,
          selectItemCall: 1
        }
      ],
      // try to select with no searchValue on losing focus with 1 productline in list
      [
        {
          searchValue: '',
          manufacturers: [
            { ...filterItemMock, productLineList: [productLineMock] }
          ],
          focusOut: true
        },
        {
          selectLastCall: 0,
          selectedId: undefined,
          selectItemCall: 0
        }
      ],
      // try to select with searchValue and 1 result
      [
        {
          searchValue: 'test',
          manufacturers: [
            {
              ...filterItemMock,
              productLineList: [
                productLineMock,
                { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
              ]
            }
          ],
          focusOut: false
        },
        {
          selectLastCall: 0,
          selectedId: productLineMock.id,
          selectItemCall: 1
        }
      ]
    )
    .it('test if selection is made', (input, expectedResult) => {
      spyOn(component.treeViewDirective, 'selectLast');
      spyOn(component, 'selectItem');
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
});
