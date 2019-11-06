/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { DxDataGridModule } from 'devextreme-angular';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EffectsModule } from '@ngrx/effects';
import { TranslateModule } from '@ngx-translate/core';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  valvesCategories,
  pumpCategory
} from '@contentselectorworkspacenew/ps/util';
import CustomStore from 'devextreme/data/custom_store';
import { ProductListMocks } from './product-list.mocks';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductListComponent],
      imports: [
        DxDataGridModule,
        HttpClientTestingModule,
        EffectsModule.forRoot([]),
        StoreModule.forRoot({}),
        TranslateModule.forRoot({})
      ],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: ''
        }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      [valvesCategories[0], of(ProductListMocks.manufacturersList), 1, 1],
      [pumpCategory, of(ProductListMocks.manufacturersList), 1, 1],
      [valvesCategories[0], of([]), 1, 0]
    )
    .it(
      'ngOnInit method',
      (
        category,
        manufacturersList,
        numberOfCallsForPipe,
        numberOfCallsForGetEntities
      ) => {
        UserConfig.category = category;
        spyOn((component as any).filtersStore, 'pipe').and.returnValues(
          manufacturersList
        );
        spyOn(component as any, 'getEntities');
        component.ngOnInit();

        expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(
          numberOfCallsForPipe
        );
        expect((component as any).getEntities).toHaveBeenCalledTimes(
          numberOfCallsForGetEntities
        );
      }
    );

  using
    .cases(
      ProductListMocks.filterStoreMockWithSelectedCategory,
      ProductListMocks.filterStoreMockWithNullSelectedCategory
    )
    .it('getEntities with selectedCategory', store => {
      spyOn(component as any, 'setCustomStore').and.returnValues(
        new CustomStore()
      );
      spyOn((component as any).filtersStore, 'pipe').and.returnValues(
        of(store)
      );

      (component as any).getEntities();

      expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
      expect((component as any).setCustomStore).toHaveBeenCalledTimes(1);
    });

  using
    .cases(ProductListMocks.componentWithDataNode, { data: [] })
    .it('setCustomStore', productLists => {
      const dataService = (component as any).dataService;
      spyOn(dataService, 'getProductListWithPagination').and.returnValue(
        of(productLists)
      );

      (component as any).setCustomStore(
        dataService,
        ['VALVE'],
        ['Belimo, Danfoss'],
        20,
        '',
        false
      );
      component.customStore.load();

      expect(dataService.getProductListWithPagination).toHaveBeenCalledTimes(1);
    });
});
