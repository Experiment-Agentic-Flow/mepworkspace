/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick
} from '@angular/core/testing';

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
import { of, Subscription } from 'rxjs';
import {
  ProductLine,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { TreeViewDirective } from 'libs/es/util/src/lib/app-tree-view.directive';
import { keyCodes, keyEvent } from 'libs/es/util/src/lib/util-data';

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let service: ErrorHandlerService;

  const storeMock = {
    pipe() {
      return of({
        manufacturers: []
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
    service = TestBed.get(ErrorHandlerService);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // it('should create', () => {
  //   expect(component).toBeTruthy();
  // });

  // it('should initialize', () => {
  //   expect(component.treeViewDirective).toBeTruthy();
  //   expect(component.manufacturersSubscription).toBeTruthy();
  //   expect(component.loadingScreenSubscription).toBeTruthy();
  // });

  // using
  //   .cases(
  //     // deselect
  //     [
  //       { itemData: productLineMock },
  //       {
  //         searchValue: '',
  //         selectedProductLine: emptyProductLine,
  //         callTimes: 1
  //       }
  //     ],
  //     // clicking on a manufacturer
  //     [
  //       { itemData: { ...productLineMock, productLineList: ['mock'] } },
  //       {
  //         searchValue: 'test',
  //         selectedProductLine: productLineMock,
  //         callTimes: 0
  //       }
  //     ],
  //     // select
  //     [
  //       { itemData: { ...productLineMock, id: '2' } },
  //       {
  //         searchValue: '',
  //         selectedProductLine: { ...productLineMock, id: '2' },
  //         callTimes: 1
  //       }
  //     ]
  //   )
  //   .it('test select item event', (event, expectedResult) => {
  //     spyOn((component as any).filtersStore, 'dispatch');
  //     spyOn(component, 'selectItem').and.callThrough();
  //     component.searchValue = 'test';
  //     component.selectedProductLine = productLineMock;

  //     component.selectItem(event);

  //     expect(component.searchValue).toEqual(expectedResult.searchValue);
  //     expect(component.selectedProductLine).toEqual(
  //       expectedResult.selectedProductLine
  //     );
  //     expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
  //       expectedResult.callTimes
  //     );
  //   });

  // using
  //   .cases(
  //     // try to select on enter with no searchValue and 1 productLine in list
  //     [
  //       {
  //         searchValue: '',
  //         manufacturers: [
  //           { ...filterItemMock, productLineList: [productLineMock] }
  //         ] as Manufacturer[],
  //         focusOut: false
  //       },
  //       {
  //         selectLastCall: 1,
  //         selectedId: productLineMock.id,
  //         selectItemCall: 1
  //       }
  //     ],
  //     // try to select with no searchValue on losing focus with 1 productline in list
  //     [
  //       {
  //         searchValue: '',
  //         manufacturers: [
  //           { ...filterItemMock, productLineList: [productLineMock] }
  //         ],
  //         focusOut: true
  //       },
  //       {
  //         selectLastCall: 0,
  //         selectedId: undefined,
  //         selectItemCall: 0
  //       }
  //     ],
  //     // try to select with searchValue and 1 result
  //     [
  //       {
  //         searchValue: 'test',
  //         manufacturers: [
  //           {
  //             ...filterItemMock,
  //             productLineList: [
  //               productLineMock,
  //               { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //             ]
  //           }
  //         ],
  //         focusOut: false
  //       },
  //       {
  //         selectLastCall: 0,
  //         selectedId: productLineMock.id,
  //         selectItemCall: 1
  //       }
  //     ],

  //     // try to select with no matching productLines
  //     [
  //       {
  //         searchValue: 'noresults',
  //         manufacturers: [
  //           {
  //             ...filterItemMock,
  //             productLineList: [
  //               productLineMock,
  //               { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //             ]
  //           }
  //         ],
  //         focusOut: false
  //       },
  //       {
  //         selectLastCall: 0,
  //         selectedId: undefined,
  //         selectItemCall: 0
  //       }
  //     ]
  //   )
  //   .it('test if selection is made', (input, expectedResult) => {
  //     spyOn(component.treeViewDirective, 'selectLast');
  //     spyOn(component, 'selectItem');
  //     component.manufacturers = input.manufacturers;
  //     component.searchValue = input.searchValue;

  //     if (input.focusOut) {
  //       component.tryToSelect(input.focusOut);
  //     } else {
  //       component.tryToSelect();
  //     }

  //     expect(component.treeViewDirective.selectLast).toHaveBeenCalledTimes(
  //       expectedResult.selectLastCall
  //     );
  //     expect(component.selectItem).toHaveBeenCalledTimes(
  //       expectedResult.selectItemCall
  //     );
  //     expect(component.treeViewDirective.selectedItemId).toEqual(
  //       expectedResult.selectedId
  //     );
  //   });

  // using
  //   .cases(
  //     // on up arrow key press
  //     [
  //       {
  //         event: { keyCode: keyCodes.ArrowUp },
  //         element: { nextElementSibling: { focus: () => {} } }
  //       },
  //       1
  //     ],
  //     // on down arrow key press
  //     [
  //       {
  //         event: { keyCode: keyCodes.ArrowDown },
  //         element: { nextElementSibling: { focus: () => {} } }
  //       },
  //       1
  //     ],
  //     // on pressing another key
  //     [
  //       {
  //         event: { keyCode: keyCodes.BackSpace },
  //         element: { nextElementSibling: { focus: () => {} } }
  //       },
  //       0
  //     ]
  //   )
  //   .it('test key down event', (input, expectedResult) => {
  //     spyOn(input.element.nextElementSibling, 'focus');

  //     component.keyDownEvent(input);

  //     expect(input.element.nextElementSibling.focus).toHaveBeenCalledTimes(
  //       expectedResult
  //     );
  //   });

  // using
  //   .cases(
  //     // event is invalid type
  //     [
  //       { event: undefined },
  //       { deselectionCalls: 0, passFocusCall: 0, searchValue: '' }
  //     ],
  //     // deselect without focus pass
  //     [
  //       { event: { type: 'click' }, value: 'test' },
  //       { deselectionCalls: 1, passFocusCall: 0, searchValue: 'test' }
  //     ],
  //     // deselect with focus pass
  //     [
  //       { event: { type: keyEvent.KeyUp }, value: 'test' },
  //       { deselectionCalls: 1, passFocusCall: 1, searchValue: 'test' }
  //     ]
  //   )
  //   .it('text on remove event', (input, expectedResult) => {
  //     spyOn(component.treeViewDirective, 'deselectElement');
  //     spyOn(component, 'passFocus');

  //     component.onRemove(input);

  //     expect(component.searchValue).toEqual(expectedResult.searchValue);
  //     expect(component.treeViewDirective.deselectElement).toHaveBeenCalledTimes(
  //       expectedResult.deselectionCalls
  //     );
  //     expect(component.passFocus).toHaveBeenCalledTimes(
  //       expectedResult.passFocusCall
  //     );
  //   });

  // it('test if focus is passed', fakeAsync(() => {
  //   spyOn(component, 'passFocus').and.callThrough();
  //   spyOn(window, 'setTimeout').and.callThrough();

  //   component.passFocus();
  //   tick(11);
  //   fixture.detectChanges();

  //   expect(window.setTimeout).toHaveBeenCalled();
  // }));

  // it('test if selected ProductLine is emptied when list values change', () => {
  //   component.selectedProductLine = productLineMock;
  //   spyOn(component, 'resetList').and.callThrough();

  //   component.resetList();

  //   expect(component.selectedProductLine).toEqual(emptyProductLine);
  // });

  // using
  //   .cases(
  //     // search value has a perfect match
  //     [
  //       {
  //         searchValue: 'mock',
  //         manufacturers: [
  //           {
  //             ...filterItemMock,
  //             productLineList: [
  //               productLineMock,
  //               { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //             ]
  //           }
  //         ]
  //       },
  //       true
  //     ],
  //     // no perfect match
  //     [
  //       {
  //         searchValue: 'notfound',
  //         manufacturers: [
  //           {
  //             ...filterItemMock,
  //             productLineList: [
  //               productLineMock,
  //               { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //             ]
  //           }
  //         ]
  //       },
  //       false
  //     ]
  //   )
  //   .it(
  //     'test if selected ProductLine is emptied when list values change',
  //     (input, expectedResult) => {
  //       component.manufacturers = input.manufacturers;
  //       component.searchValue = input.searchValue;

  //       const result = component.isPerfectMatch();

  //       expect(result).toEqual(expectedResult);
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       {
  //         manufacturersSubscription: new Subscription(),
  //         loadingScreenSubscription: new Subscription(),
  //         noContentWarning: new Subscription()
  //       },
  //       false
  //     ],
  //     [
  //       {
  //         manufacturersSubscription: undefined,
  //         loadingScreenSubscription: undefined,
  //         noContentWarning: undefined
  //       },
  //       true
  //     ]
  //   )
  //   .it('test on destroy', (input, subscriptionsAreEmpty) => {
  //     component.manufacturersSubscription = input.manufacturersSubscription;
  //     component.loadingScreenSubscription = input.loadingScreenSubscription;
  //     component.noContentWarning = input.noContentWarning;
  //     if (!subscriptionsAreEmpty) {
  //       spyOn(component.manufacturersSubscription, 'unsubscribe');
  //       spyOn(component.loadingScreenSubscription, 'unsubscribe');
  //       spyOn(component.noContentWarning, 'unsubscribe');
  //     }

  //     component.ngOnDestroy();

  //     if (!subscriptionsAreEmpty) {
  //       expect(
  //         component.manufacturersSubscription.unsubscribe
  //       ).toHaveBeenCalled();
  //       expect(
  //         component.loadingScreenSubscription.unsubscribe
  //       ).toHaveBeenCalled();
  //       expect(component.noContentWarning.unsubscribe).toHaveBeenCalled();
  //     }
  //   });

  // using
  //   .cases(
  //     // no manufacturers
  //     [[], []],
  //     // no generic manufacturer in array
  //     [
  //       [
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '2',
  //           name: 'manufacturerMock',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         }
  //       ],
  //       [
  //         {
  //           id: '2',
  //           name: 'manufacturerMock',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         }
  //       ]
  //     ],
  //     // array contains generic manufacturer (array already sorted)
  //     [
  //       [
  //         {
  //           id: '2',
  //           name: 'Unspecified',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '4',
  //           name: 'Copper',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         }
  //       ],
  //       [
  //         {
  //           id: '2',
  //           name: 'Generic',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '4',
  //           name: 'Copper',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         }
  //       ]
  //     ],
  //     // array contains generic manufacturer (array not sorted)
  //     [
  //       [
  //         {
  //           id: '3',
  //           name: 'AnotherMock',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '2',
  //           name: 'Unspecified',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '4',
  //           name: 'AnotherMock',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         }
  //       ],
  //       [
  //         {
  //           id: '2',
  //           name: 'Generic',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '3',
  //           name: 'AnotherMock',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           id: '4',
  //           name: 'AnotherMock',
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         },
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             productLineMock,
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' }
  //           ]
  //         }
  //       ]
  //     ]
  //   )
  //   .it(
  //     'test generic manufacturer placing',
  //     (manufacturers, expectedResult) => {
  //       spyOn(component as any, 'placeGenericManufacturer').and.callThrough();

  //       const result = (component as any).placeGenericManufacturer(
  //         manufacturers
  //       );

  //       expect(result).toEqual(expectedResult);
  //     }
  //   );

  // using
  //   .cases(
  //     // store has data
  //     [
  //       [
  //         {
  //           id: '3',
  //           name: 'AnotherMock',
  //           productLineList: [
  //             { ...productLineMock, id: '2', name: 'mock', tags: 'mock' },
  //             productLineMock
  //           ]
  //         },
  //         {
  //           id: '2',
  //           name: 'Unspecified',
  //           productLineList: [
  //             productLineMock,
  //             {
  //               manufacturerId: '423',
  //               id: '2',
  //               name: 'procuctLineMock',
  //               tags: 'mock'
  //             },
  //             {
  //               manufacturerId: '4234',
  //               id: '243',
  //               name: 'anotherMock',
  //               tags: 'mock'
  //             },
  //             {
  //               manufacturerId: '4234',
  //               id: '2321',
  //               name: 'anotherMock',
  //               tags: 'mock'
  //             }
  //           ]
  //         },
  //         {
  //           id: '4',
  //           name: 'Copper',
  //           productLineList: []
  //         },
  //         {
  //           ...filterItemMock,
  //           productLineList: [
  //             {
  //               ...productLineMock,
  //               id: '2',
  //               name: 'anotherMock',
  //               tags: 'mock'
  //             }
  //           ]
  //         }
  //       ],
  //       false
  //     ],
  //     // store returns no data
  //     [[], true]
  //   )
  //   .it('test on init', (storeManufacturers, storeNoContent) => {
  //     (component as any).handlerService = service;
  //     spyOn((component as any).filtersStore, 'dispatch');
  //     spyOn(service, 'noDataError');
  //     spyOn(service, 'noDisplayDataWarning');
  //     (component as any).productsStore = {
  //       pipe() {
  //         return of({
  //           manufacturers: storeManufacturers,
  //           noContent: storeNoContent
  //         });
  //       },
  //       dispatch() {}
  //     };

  //     component.ngOnInit();

  //     expect(component.manufacturersSubscription).toBeTruthy();
  //     expect((component as any).filtersStore.dispatch).toHaveBeenCalled();
  //     expect(service.noDataError).toHaveBeenCalledTimes(storeNoContent ? 1 : 0);
  //     expect(service.noDisplayDataWarning).toHaveBeenCalledTimes(
  //       storeNoContent ? 0 : 1
  //     );
  //   });
});
