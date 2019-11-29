/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { DxSelectBoxModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';
import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick
} from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import * as util from '@contentselectorworkspacenew/es/util';
import { FiltersComponent } from './filters.component';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { stateDisabled } from '@contentselectorworkspacenew/es/util';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let inputElement: any;

  const testCategories: FilterItem[] = [
    { id: 'id_coupling', name: 'test_coupling' },
    { id: 'id_bend', name: 'test_bend' }
  ];

  const testDisciplines: FilterItem[] = [
    { id: 'id_discipline_1', name: 'discipline_1' },
    { id: 'id_discipline_2', name: 'discipline_2' }
  ];

  const storeMock = {
    pipe() {
      return of({
        Filters: {
          fittingsList: [],
          discipline: 'Piping',
          fitting: ''
        }
      });
    },
    dispatch() { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        DxSelectBoxModule,
        HttpClientTestingModule,
        TranslocoTestingModule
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

  it('ngOnInit - categories - no data', () => {
    (component as any).categories = undefined;
    (component as any).currentFitting = undefined;
    const state = {
      fittingsList: [],
      discipline: 'Piping',
      fitting: null
    };

    spyOn((component as any).filtersStore, 'pipe').and.returnValue(of(state));
    component.ngOnInit();

    expect(component.categories).toEqual(undefined);
    expect(component.currentFitting).toEqual(undefined);
  });

  it('ngOnInit - categories', () => {
    (component as any).categories = undefined;
    (component as any).currentFitting = undefined;

    const expectedCategories = [
      { id: 'bend', name: 'Bend' },
      { id: 'endPiece', name: 'End piece' }
    ];
    const expectedCurrentFitting = { id: 'bend', name: 'Bend' };
    const state = {
      fittingsList: ['bend', 'endPiece'],
      discipline: 'Piping',
      fitting: 'bend'
    };

    spyOn((component as any).filtersStore, 'pipe').and.returnValue(of(state));
    spyOn((component as any).filterService, 'translateCategories').and.returnValue(of(expectedCategories));
    component.ngOnInit();

    expect(component.categories).toEqual(expectedCategories);
    expect(component.currentFitting).toEqual(expectedCurrentFitting);
  });

  it('ngOnInit - disciplines', () => {
    // Because the component is created ngOnInit is called first by beforeEach.
    // We need to reset the state for disciplines.
    (component as any).disciplines = undefined;

    component.ngOnInit();

    expect(component.disciplines).toBe(util.disciplines);
  });

  using
    .cases(
      // undefined disciplines
      [undefined, undefined, 0],
      // undefined initial discipline
      [undefined, testDisciplines[0], 1],
      // the previous discipline is the same with the event discipline
      [testDisciplines[0], testDisciplines[0], 0],
      // the previous discipline is different than the event discipline
      [testDisciplines[1], testDisciplines[0], 1]
    )
    .it(
      'selectDiscipline',
      (initialDiscipline, expectedCurrentDiscipline, expectedDispatchCalls) => {
        // Because the component is created ngOnInit is called first by beforeEach.
        // We need to reset the state for disciplines.
        (component as any).currentDiscipline = initialDiscipline;

        spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {
          return of(false);
        });

        const event = {
          element: {
            classList: inputElement.classList
          },
          itemData: expectedCurrentDiscipline
        };
        component.selectDiscipline(event);

        expect(component.currentDiscipline).toEqual(expectedCurrentDiscipline);
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedDispatchCalls
        );
      }
    );

  using
    .cases(
      // undefined fitting
      [undefined, undefined, 0],
      // undefined initial fitting
      [undefined, testCategories[0], 1],
      // the previous fitting is the same with the event fitting
      [testCategories[0], testCategories[0], 0],
      // the previous fitting is different than the event fitting
      [testCategories[1], testCategories[0], 1]
    )
    .it(
      'selectFitting',
      (initialFitting, expectedCurrentFitting, expectedDispatchCalls) => {
        // Because the component is created ngOnInit is called first by beforeEach.
        // We need to reset the state for current fitting.
        (component as any).currentFitting = initialFitting;

        spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {
          return of(true);
        });

        const event = {
          element: {
            classList: inputElement.classList
          },
          itemData: expectedCurrentFitting
        };
        component.selectFitting(event);

        expect(component.currentFitting).toEqual(expectedCurrentFitting);
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedDispatchCalls
        );
      }
    );

  using
    .cases(
      // starts with (remove)
      [testDisciplines[0].name, 0, 0],
      // doesn't starts with (add)
      ['testDiscipline', 2, 0],
      // starts with (remove) and opens dropdown
      [testDisciplines[0].name, -1, 1],
      // doesn't starts with (add) and opens dropdown
      ['testDiscipline', 1, 1]
    )
    .it(
      'inputValueChangeforDisciplines',
      (targetValue, adjustEventClassList, dropdownOpenCalls) => {
        // Use test disciplines for input.
        (component as any).disciplines = testDisciplines;
        spyOn(component.disciplineDropdown.instance, 'open');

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

        component.inputValueChangeforDisciplines(event);

        if (dropdownOpenCalls === 1) {
          component.currentDisciplineEvent.remove(stateDisabled);
          component.inputValueChangeforDisciplines(event);
        }

        const expectedLength = initialClassListLength + adjustEventClassList;
        expect(component.currentDisciplineEvent.length).toEqual(expectedLength);
        expect(component.dropdownContentDiscipline.length).toEqual(
          expectedLength
        );
        expect(
          component.disciplineDropdown.instance.open
        ).toHaveBeenCalledTimes(dropdownOpenCalls);
      }
    );

  using
    .cases(
      // starts with (remove)
      [testCategories[0].name, 0, 0],
      // doesn't starts with (add)
      ['testCategories', 2, 0],
      // starts with (remove) and open dropdown
      [testCategories[0].name, -1, 1],
      // doesn't starts with (add) and open dropdown
      ['testCategories', 1, 1]
    )
    .it(
      'inputValueChangeforFittings',
      (targetValue, adjustEventClassList, dropdownOpenCalls) => {
        // Use test categories for input.
        (component as any).categories = testCategories;
        component.isFitting = true;
        component.currentFitting = testCategories[0];
        fixture.detectChanges();

        spyOn(component.fittingDropdown.instance, 'open');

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

        component.inputValueChangeforFittings(event);

        if (dropdownOpenCalls === 1) {
          component.currentFittingEvent.remove(stateDisabled);
          component.inputValueChangeforFittings(event);
        }

        const expectedLength = initialClassListLength + adjustEventClassList;
        expect(component.currentFittingEvent.length).toEqual(expectedLength);
        expect(component.dropdownContentFitting.length).toEqual(expectedLength);
        expect(component.fittingDropdown.instance.open).toHaveBeenCalledTimes(
          dropdownOpenCalls
        );
      }
    );

  using
    .cases(
      ['testDiscipline_1', 'Piping', false],
      ['testDiscipline_1', 'Piping', false],
      ['testDiscipline_1', 'Piping', true],
      ['testDiscipline_1', 'Piping', true]
    )
    .it(
      'resetSearchTextOnCloseDropdownDiscipline',
      (dropdownValue, disciplineName, noEvent) => {
        component.disciplineDropdown.value = dropdownValue;
        component.currentDiscipline.name = disciplineName;
        component.disciplineDropdown.selectedItem = component.currentDiscipline;

        // Set the input data
        (component as any).currentDisciplineEvent = inputElement.classList;
        (component as any).dropdownContentDiscipline = inputElement.classList;
        spyOn(
          (component as any).currentDisciplineEvent,
          'remove'
        ).and.callThrough();
        spyOn(component.disciplineDropdown.instance, 'reset');

        if (noEvent) {
          (component as any).currentDisciplineEvent = undefined;
        }

        // Call method
        component.resetSearchTextOnCloseDropdownDiscipline();

        // Validate
        expect(component.disciplineDropdown.value).toEqual(
          component.currentDiscipline.name
        );
        expect(component.disciplineDropdown.selectedItem).toEqual(
          component.currentDiscipline
        );

        if (!noEvent) {
          expect(
            (component as any).currentDisciplineEvent.remove
          ).toHaveBeenCalled();
          expect(
            (component as any).dropdownContentDiscipline.remove
          ).toHaveBeenCalled();
        }
        const callTimes = dropdownValue === disciplineName ? 0 : 1;
        expect(
          component.disciplineDropdown.instance.reset
        ).toHaveBeenCalledTimes(callTimes);
      }
    );

  using
    .cases(
      ['testFitting_1', 'testFitting_1', false],
      ['testFitting_1', 'testFitting_2', false],
      ['testFitting_1', 'testFitting_1', true],
      ['testFitting_1', 'testFitting_2', true]
    )
    .it(
      'resetSearchTextOnCloseDropdownFitting',
      (dropdownValue, fittingName, noEvent) => {
        component.isFitting = true;
        component.currentFitting = { id: fittingName, name: fittingName };
        fixture.detectChanges();

        component.fittingDropdown.value = dropdownValue;
        component.fittingDropdown.selectedItem = component.currentFitting;

        // Set the input data
        (component as any).currentFittingEvent = inputElement.classList;
        (component as any).dropdownContentFitting = inputElement.classList;

        spyOn(
          (component as any).currentFittingEvent,
          'remove'
        ).and.callThrough();
        spyOn(component.fittingDropdown.instance, 'reset');

        if (noEvent) {
          (component as any).currentFittingEvent = undefined;
        }

        // Call method
        component.resetSearchTextOnCloseDropdownFitting();

        // Validate
        expect(component.fittingDropdown.value).toEqual(
          component.currentFitting.id
        );
        expect(component.fittingDropdown.selectedItem).toEqual(
          component.currentFitting
        );

        if (!noEvent) {
          expect(
            (component as any).currentFittingEvent.remove
          ).toHaveBeenCalled();
          expect(
            (component as any).dropdownContentFitting.remove
          ).toHaveBeenCalled();
        }
      }
    );

  using
    .cases(
      [{ opened: false, instance: { open: () => { } } }],
      [{ opened: true, instance: { open: () => { } } }]
    )
    .it(
      'test if dropdown opens on focus',
      fakeAsync(filterComponent => {
        spyOn(component, 'openList').and.callThrough();
        spyOn(window, 'setTimeout').and.callThrough();
        spyOn(filterComponent.instance, 'open');

        component.openList(filterComponent);
        tick(101);
        fixture.detectChanges();

        expect(window.setTimeout).toHaveBeenCalled();
        expect(filterComponent.instance.open).toHaveBeenCalledTimes(
          filterComponent.opened ? 0 : 1
        );
      })
    );
});
