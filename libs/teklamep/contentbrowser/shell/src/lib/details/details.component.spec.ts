/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as mapper from './entity-mapper';

import { DetailsComponent } from './details.component';
import { using } from 'jasmine-test-cases';
import { EntityListMocks, ScrollBarResult } from '@hcworkspace/teklamep/shared/entity-list';
import { EntityState } from '../+state/content-browser.reducer';
import * as fromStateActions from '../+state/content-browser.actions';

describe('DetailsComponent', () => {
  let component: DetailsComponent;
  let fixture: ComponentFixture<DetailsComponent>;
  let store;
  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    EntityState: {
      selectedEntity: undefined,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DetailsComponent],
      providers: [provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<Store<{ EntityState: EntityState; Error: fromSharedState.ErrorState }>>(Store) as MockStore<{
      EntityState: EntityState;
      Error: fromSharedState.ErrorState;
    }>;
    fixture = TestBed.createComponent(DetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases([{ error: 'errorMock' }, 2], [{ error: undefined }, 0])
    .it('setError', (errorState, expectedDisableCalls) => {
      spyOn(component, 'disableUiInteractions');
      store.setState({
        ...mockedState,
        Error: errorState,
      });

      (component as any).setError();

      expect(component.disableUiInteractions).toHaveBeenCalledTimes(expectedDisableCalls);
    });

  using
    .cases(['VALVE', mapper.valvesDetailsMap], ['PUMP', mapper.pumpsDetailsMap])
    .it('mapEntity', (category, expectedMap) => {
      (component as any).mapEntity(category);
      expect(component.showDetailProperties).toEqual(expectedMap);
    });

  using
    .cases(
      [true, undefined],
      [
        false,
        {
          entitiesResulted: [
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
          ],
          isNextPage: true,
        },
      ]
    )
    .it('loadCallback', (currentError, data) => {
      component.currentError = currentError;
      const expectedResult: ScrollBarResult = data;
      const value: ScrollBarResult = component.loadCallback();
      expect(value).toEqual(expectedResult);
    });

  using.cases([[{ category: 'not null' }], 1], [undefined, 0]).it('selectEntity', (entity, expectedCalls) => {
    spyOn((component as any).entityState, 'dispatch').and.callFake(() => {});
    const spy = spyOn(component as any, 'mapEntity').and.callFake(() => {});

    component.selectEntity(entity);

    expect((component as any).entityState.dispatch).toHaveBeenCalledWith(
      fromStateActions.changeSelectedEntity({ selectedEntity: component.product })
    );
    expect(spy).toHaveBeenCalledTimes(expectedCalls);
  });

  it('disableUiInteractions', () => {
    const spy = spyOn(component.resetEntityListSubject, 'next');
    component.disableUiInteractions();
    expect(spy).toHaveBeenCalled;
  });
});
