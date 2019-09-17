/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTagBoxModule
} from 'devextreme-angular';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FiltersComponent } from './filters.component';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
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
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        DxSelectBoxModule,
        HttpClientTestingModule,
        DxTextBoxModule,
        DxTagBoxModule
      ],
      declarations: [FiltersComponent],
      providers: [
        {
          provide: Store,
          useValue: storeMock
        },
        UtilsService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
