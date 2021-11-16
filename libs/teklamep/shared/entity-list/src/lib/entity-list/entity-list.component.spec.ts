/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntityListComponent } from './entity-list.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { using } from 'jasmine-test-cases';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EntityListMocks } from './entity-list.mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { ScrollBarResult } from './scrollBarResult';

describe('EntityListComponent', () => {
  let component: EntityListComponent;
  let fixture: ComponentFixture<EntityListComponent>;
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EntityListComponent],
      imports: [
        DevextremeTestDoublesModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        TeklamepSharedLoadingScreenModule,
      ],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: '',
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
        ErrorHandlerService,
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(EntityListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.dataGrid = undefined;
  });
  afterEach(() => {
    TestBed.resetTestingModule();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit verticalView', () => {
    spyOn(component, 'setInfiniteScrollDataSource');
    spyOn(component.loadingScreenSubject, 'subscribe');
    spyOn(component.resetListSubject, 'subscribe');
    component.ngOnInit();
    expect(component.setInfiniteScrollDataSource).toHaveBeenCalledTimes(1);
    expect(component.loadingScreenSubject.subscribe).toHaveBeenCalledTimes(1);
    expect(component.resetListSubject.subscribe).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [
        [EntityListMocks.propertiesMapElement, EntityListMocks.propertiesMapElement],
        [[EntityListMocks.propertiesMapElement], [EntityListMocks.propertiesMapElement]],
      ],
      [
        [
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
        ],
        [
          [
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
          ],
          [
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
          ],
        ],
      ],
      [
        [
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
          EntityListMocks.propertiesMapElement,
        ],
        [
          [
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
          ],
          [
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
            EntityListMocks.propertiesMapElement,
          ],
        ],
      ]
    )
    .it('ngOnInit horizontalView', (propertiesMap, expectedProperties) => {
      component.propertiesVerticalView = false;
      component.propertiesMap = propertiesMap;
      spyOn(component, 'setInfiniteScrollDataSource');
      spyOn(component.loadingScreenSubject, 'subscribe');
      spyOn(component.resetListSubject, 'subscribe');
      component.ngOnInit();
      expect(component.setInfiniteScrollDataSource).toHaveBeenCalledTimes(1);
      expect(component.loadingScreenSubject.subscribe).toHaveBeenCalledTimes(1);
      expect(component.resetListSubject.subscribe).toHaveBeenCalledTimes(1);
      expect(component.properties).toEqual(expectedProperties);
    });

  using.cases([EntityListMocks.parsedValve], [undefined]).it('setEditEntity', (editEntity) => {
    (component.dataGrid as any) = { instance: undefined };
    spyOn(component, 'setInfiniteScrollDataSource');
    component.editEntity = editEntity;
    expect((component as any).editProduct).toEqual(editEntity);
    expect(component.setInfiniteScrollDataSource).toHaveBeenCalledTimes(1);
  });

  it('setInfiniteScrollDataSource', () => {
    (component.dataGrid as any) = { instance: undefined };
    (component.dataGrid.instance as any) = { getScrollable: () => undefined };
    spyOn(component.dataGrid.instance, 'getScrollable');
    component.setInfiniteScrollDataSource();
    expect(component.dataGrid.instance.getScrollable).toHaveBeenCalledTimes(1);
  });

  it('loadingScreenSubject', () => {
    component.showLoadingScreen = true;
    component.loadingScreenSubject.next(false);
    expect(component.showLoadingScreen).toBeFalsy();
  });

  it('resetListSubject', () => {
    spyOn(component, 'setInfiniteScrollDataSource');
    component.resetListSubject.next();
    expect(component.setInfiniteScrollDataSource).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [{ entitiesResulted: [], isNextPage: false }, undefined, true, 1, true, 1, []],
      [{ entitiesResulted: null, isNextPage: false }, undefined, true, 1, true, 1, []],
      [{ entitiesResulted: undefined, isNextPage: false }, EntityListMocks.parsedProduct, true, 1, true, 1, []],
      [{ entitiesResulted: [], isNextPage: false }, EntityListMocks.parsedProduct, false, 1, true, 1, []],
      [{ entitiesResulted: [], isNextPage: false }, EntityListMocks.parsedProduct, true, 1, true, 1, []],
      [
        {
          entitiesResulted: [EntityListMocks.componentResults],
          isNextPage: false,
        },
        EntityListMocks.parsedProduct,
        true,
        1,
        true,
        2,
        [EntityListMocks.componentResults],
      ],
      [
        {
          entitiesResulted: [EntityListMocks.componentResults],
          isNextPage: false,
        },
        EntityListMocks.parsedProduct,
        false,
        1,
        true,
        2,
        [EntityListMocks.componentResults],
      ],
      [
        {
          entitiesResulted: [EntityListMocks.componentResults],
          isNextPage: false,
        },
        EntityListMocks.parsedProduct,
        false,
        1,
        false,
        1,
        [EntityListMocks.componentResults],
      ],
      [
        {
          entitiesResulted: [EntityListMocks.componentResults],
          isNextPage: false,
        },
        EntityListMocks.parsedProduct,
        false,
        1,
        undefined,
        1,
        [EntityListMocks.componentResults],
      ],
      [
        undefined,
        EntityListMocks.parsedProduct,
        false,
        1,
        undefined,
        0,
        [],
      ]
    )
    .it(
      'setCustomStore',
      async (
        parsedProducts,
        editProduct,
        firstTimeEdit: boolean,
        callsLoadEntitiesCallback,
        resetPage: boolean,
        loadingScreenSubjectCallTimes: number,
        expectedResult
      ) => {
        (component.dataGrid as any) = { instance: undefined };
        (component.dataGrid.instance as any) = { getScrollable: () => undefined };
        const validationLoadData = { firstTimeEdit, isNextPage: true };
        component.loadEntitiesCallback = () => new ScrollBarResult();
        spyOn(component, 'loadEntitiesCallback').and.returnValue(parsedProducts);
        spyOn(component, 'setInfiniteScrollDataSource');
        spyOn(component.loadingScreenSubject, 'next');
        if (resetPage !== undefined) {
          (component as any).setCustomStore(
            component.loadEntitiesCallback,
            editProduct,
            validationLoadData,
            1,
            component.loadingScreenSubject,
            'id',
            resetPage
          );
        } else {
          (component as any).setCustomStore(
            component.loadEntitiesCallback,
            editProduct,
            validationLoadData,
            1,
            component.loadingScreenSubject,
            'id'
          );
        }
        const result = await component.customStore.load();
        expect(component.loadEntitiesCallback).toHaveBeenCalledTimes(callsLoadEntitiesCallback);
        expect(component.loadingScreenSubject.next).toHaveBeenCalledTimes(loadingScreenSubjectCallTimes);
        expect(result).toEqual(expectedResult);
      }
    );

  it('selectItem when rowElement equals selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;
    component.selectedRowItem = { classList: list };
    const event = {
      rowElement: component.selectedRowItem,
    };
    spyOn(component as any, 'dispatchSelectedElement');
    component.selectItem(event);
    expect((component as any).dispatchSelectedElement).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem).toBeUndefined();
  });

  it('selectItem when rowElement not equal with selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;
    const id = 'testId';
    component.selectedRowItem = { classList: list };
    list.add('dx-row');
    const event = {
      rowElement: { classList: list },
      component: { getRowIndexByKey: (parameter) => 1 },
      data: { id },
    };
    spyOn(event.component, 'getRowIndexByKey').and.callThrough();
    spyOn(component as any, 'dispatchSelectedElement');
    spyOn(component.selectedRowItem.classList, 'remove');
    spyOn(component.selectedRowItem.classList, 'add');
    component.selectItem(event);
    expect(event.component.getRowIndexByKey).toHaveBeenCalledWith(id);
    expect((component as any).dispatchSelectedElement).toHaveBeenCalledTimes(1);
    expect((component as any).dispatchSelectedElement).toHaveBeenCalledWith({
      ...event.data,
      index: 2,
    });
    expect(component.selectedRowItem.classList.remove).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.add).toHaveBeenCalledTimes(1);
  });

  it('selectItem with selectedRowItem null', () => {
    component.selectedRowItem = null;
    const list = document.getElementById('gridContainer').classList;
    const event = {
      rowElement: {
        classList: list,
      },
    };
    spyOn(component as any, 'dispatchSelectedElement');
    component.selectItem(event);
    expect((component as any).dispatchSelectedElement).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList).toEqual(event.rowElement.classList);
  });

  it('dispatchSelectedElement', () => {
    spyOn(component.selectEntity, 'next');
    (component as any).dispatchSelectedElement(EntityListMocks.parsedProduct);
    expect(component.selectEntity.next).toHaveBeenCalledWith(EntityListMocks.parsedProduct);
  });

  it('setImageLoaded', () => {
    const product = { data: {} };
    component.setImageLoaded(product);
    expect((product as any).data.imageLoaded).toBeTruthy();
  });

  using
    .cases(
      [undefined, true, true, true, false, 1, 0, 0],
      [EntityListMocks.parsedProduct, false, true, true, 3, 1, 0, 0],
      [EntityListMocks.parsedProduct, true, false, true, 3, 1, 0, 0],
      [EntityListMocks.parsedProduct, true, true, false, 3, 1, 0, 0],
      [EntityListMocks.parsedProduct, true, true, true, 3, -1, 0, 0],
      [EntityListMocks.parsedProduct, true, true, true, 3, 1, 1, 0],
      [EntityListMocks.parsedProduct, true, true, true, 4, 11, 1, 1],
      [EntityListMocks.parsedProduct, true, true, true, 4, 16, 1, 1],
      [EntityListMocks.parsedProduct, true, true, true, 4, 17, 1, 1]
    )
    .it(
      'preselect element in Edit mode',
      (
        editProduct,
        firstTimeToEdit: boolean,
        eventExist: boolean,
        componentExist: boolean,
        middleIndex: number,
        rowIndex: number,
        callDispatch: number,
        callScroll: number
      ) => {
        component.editEntity = editProduct;
        (component as any).validationLoadData.firstTimeEdit = firstTimeToEdit;
        (component as any).middleAditionalIndex = middleIndex;
        const event = EntityListMocks.getEvent(eventExist, componentExist, rowIndex);
        spyOn(component as any, 'dispatchSelectedElement');
        spyOn(component as any, 'scrollToCorrectPosition').and.callThrough();
        component.preselectElementInEditMode(event);
        expect((component as any).dispatchSelectedElement).toHaveBeenCalledTimes(callDispatch);
        expect((component as any).scrollToCorrectPosition).toHaveBeenCalledTimes(callScroll);
        if (callDispatch) {
          const items = event.component.getDataSource().items();
          const item = items[rowIndex];
          let editProductIndex = event.component.getRowIndexByKey(rowIndex);
          expect((component as any).dispatchSelectedElement).toHaveBeenCalledWith({
            ...item,
            index: ++editProductIndex,
          });
        }
      }
    );
});
