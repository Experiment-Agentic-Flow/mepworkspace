/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { using } from 'jasmine-test-cases';
import {
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTagBoxModule
} from 'devextreme-angular';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FiltersComponent } from './filters.component';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { By } from '@angular/platform-browser';
fdescribe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let inputElement: any;

  const stateDisabled = 'dx-state-disabled';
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

  const testCategories: FilterItem[] = [
    { id: 'id_butterfly_valve', name: 'test_butterfly_valve' },
    { id: 'id_ball_valve', name: 'test_ball_valve' }
  ];

  const testManufacturers: FilterItem[] = [
    { id: 'id_manufacturer_1', name: 'manufacturer_1' },
    { id: 'id_manufacturer_2', name: 'manufacturer_2' }
  ];

  const testDiameters: FilterItem[] = [
    { id: 'id_diameter_1', name: 'discipline_1' },
    { id: 'id_diameter_2', name: 'discipline_2' }
  ];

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
    // Create the input element. Use a copy of it.
    inputElement = Object.assign(
      fixture.debugElement.query(By.css('.input')).nativeElement
    );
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
    .cases(['Danfoss', 'Danfos', 1], ['Dan', 'Dan', 0])
    .it(
      'test TextBox value changed event',
      (value, previousValue, expectedNumberOfCalls) => {
        spyOn((component as any).filtersStore, 'dispatch').and.callFake(
          () => {}
        );

        const event = {
          value,
          previousValue
        };
        component.onSearch(event);

        expect((component as any).filtersStore).toBeTruthy();
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  using
    .cases(
      // starts with (remove)
      [testCategories[0].name, 0, 0],
      // doesn't starts with (add)
      ['testCategories', 2, 0],
      // starts with (remove) and opens dropdown
      [testCategories[0].name, -1, 1],
      // doesn't starts with (add) and opens dropdown
      ['testDiscipline', 1, 1]
    )
    .it(
      'inputValueChangeforCategories',
      (targetValue, adjustEventClassList, dropdownOpenCalls) => {
        // Use test disciplines for input.
        (component as any).categories = testCategories;
        spyOn(component.categoriesDropdown.instance, 'open');

        // Save the initial class list length for validations.
        const initialClassListLength = inputElement.classList.length;

        // Create the event.
        const event = {
          element: {
            classList: inputElement.classList
          },
          event: {
            target: {
              value: targetValue
            }
          }
        };

        spyOn(document, 'querySelector').and.callFake(() => {
          return inputElement;
        });

        component.inputValueChangeforCategories(event);

        if (dropdownOpenCalls === 1) {
          component.currentCategoryEvent.remove(stateDisabled);
          component.inputValueChangeforCategories(event);
        }

        const expectedLength = initialClassListLength + adjustEventClassList;
        expect(component.currentCategoryEvent.length).toEqual(expectedLength);
        expect(component.dropdownContentCategory.length).toEqual(
          expectedLength
        );
        expect(
          component.categoriesDropdown.instance.open
        ).toHaveBeenCalledTimes(dropdownOpenCalls);
      }
    );
});
