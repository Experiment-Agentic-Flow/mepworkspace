/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FiltersComponent } from './filters.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DxSelectBoxModule } from 'devextreme-angular';
import { StoreModule, Store } from '@ngrx/store';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import * as util from '@contentselectorworkspacenew/es/util';
import { using } from 'jasmine-test-cases';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

fdescribe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;

  const testCategories: FilterItem[] = [
    { id: 'id_coupling', name: 'test_coupling' },
    { id: 'id_bend', name: 'test_bend' }
  ];

  const testDisciplines: FilterItem[] = [
    { id: 'id_discipline_1', name: 'discipline_1' },
    { id: 'id_discipline_2', name: 'discipline_2' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        DxSelectBoxModule,
        HttpClientTestingModule
      ],
      declarations: [FiltersComponent],
      providers: [
        {
          provide: Store,
          useFactory: () => ({
            select: () => of(),
            dispatch: () => {},
            pipe: () => {}
          })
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

  using
    .cases(
      // undefined categories
      [undefined, undefined, 0],
      // empty categories
      [[], undefined, 0],
      // valid categories
      [testCategories, testCategories[0], testCategories.length]
    )
    .it(
      'ngOnInit - categories',
      (
        expectedCategories,
        expectedCurrentFitting,
        expectedTranslationCalls
      ) => {
        (component as any).currentFitting = undefined;

        spyOn(
          (component as any).utilsService,
          'addFittingsCategories'
        ).and.returnValue(expectedCategories);
        spyOn((component as any).translateService, 'get').and.callThrough();

        component.ngOnInit();

        expect(component.categories).toBe(expectedCategories);
        expect(component.currentFitting).toEqual(expectedCurrentFitting);

        expect(
          (component as any).utilsService.addFittingsCategories
        ).toHaveBeenCalledTimes(1);
        expect((component as any).translateService.get).toHaveBeenCalledTimes(
          expectedTranslationCalls
        );
      }
    );

  using
    .cases(
      // undefined disciplines
      [undefined, undefined, undefined],
      // empty disciplines
      [[], undefined, undefined],
      // valid disciplines
      [testDisciplines, testDisciplines, testDisciplines[0]]
    )
    .it(
      'ngOnInit - disciplines',
      (inputDisciplines, expectedDisciplines, expectedCurrentDiscipline) => {
        spyOnProperty(util, 'disciplines').and.returnValue(inputDisciplines);

        component.ngOnInit();

        expect(component.disciplines).toBe(expectedDisciplines);
        expect(component.currentDiscipline).toEqual(expectedCurrentDiscipline);
      }
    );
});
