/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { DxDataGridModule } from 'devextreme-angular';
import { Store, StoreModule } from '@ngrx/store';
import { of, EMPTY } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EffectsModule } from '@ngrx/effects';
import { TranslateModule } from '@ngx-translate/core';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  valvesCategories,
  pumpCategory
} from '@contentselectorworkspacenew/ps/util';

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

const manufacturers = [
  {
    id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
    name: 'Danfoss',
    productLineList: [
      {
        id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
        name: 'Danfoss',
        manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
      }
    ]
  },
  {
    id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
    name: 'IMI Hydronic Engineering',
    productLineList: [
      {
        id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
        name: 'IMI Hydronic Engineering',
        manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
      }
    ]
  }
];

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
          provide: Store,
          useValue: storeMock
        },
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

  it('ngOnInit method with valve category', () => {
    UserConfig.category = valvesCategories[0];
    spyOn((component as any).filtersStore, 'pipe').and.returnValues(
      of(manufacturers)
    );
    spyOn(component as any, 'getEntities');
    component.ngOnInit();

    expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
    expect((component as any).getEntities).toHaveBeenCalledTimes(1);
  });

  it('ngOnInit method with pump category', () => {
    UserConfig.category = pumpCategory;
    spyOn((component as any).filtersStore, 'pipe').and.returnValues(
      of(manufacturers)
    );
    spyOn(component as any, 'getEntities');
    component.ngOnInit();

    expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
    expect((component as any).getEntities).toHaveBeenCalledTimes(1);
  });

  it('ngOnInit method with empty manufacturer list', () => {
    UserConfig.category = valvesCategories[0];
    spyOn((component as any).filtersStore, 'pipe').and.returnValue(EMPTY);
    spyOn(component as any, 'getEntities');
    component.ngOnInit();

    expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
    expect((component as any).getEntities).toHaveBeenCalledTimes(0);
  });
});
