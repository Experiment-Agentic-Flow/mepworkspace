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
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { HttpClient } from '@angular/common/http';
import { ContentBrowserFacade } from '../+state/content-browser.facade';

describe('DetailsComponent', () => {
  let service: ContentDataService;
  let httpClient: HttpClient;
  let component: DetailsComponent;
  let fixture: ComponentFixture<DetailsComponent>;
  let contentBrowserFacade: ContentBrowserFacade;
  let store;
  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    Entity: {
      selectedEntity: undefined,
      filters: undefined,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DetailsComponent],
      providers: [
        ContentDataService,
        provideMockStore({ initialState: mockedState }),
        { provide: 'topazV3ConsumerUrl', useValue: 'mockedURL' },
      ],
      imports: [HttpClientTestingModule],
    }).compileComponents();
    store = TestBed.inject<Store<{ Entity: EntityState; Error: fromSharedState.ErrorState }>>(Store) as MockStore<{
      Entity: EntityState;
      Error: fromSharedState.ErrorState;
    }>;
    service = TestBed.inject(ContentDataService);
    httpClient = TestBed.inject(HttpClient);
    fixture = TestBed.createComponent(DetailsComponent);
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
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

  // using
  //   .cases(
  //     [true, undefined],
  //     [
  //       false,
  //       {
  //         entitiesResulted: [
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //           EntityListMocks.parsedValve,
  //         ],
  //         isNextPage: true,
  //       },
  //     ]
  //   )
  //   .it('loadCallback', async (currentError, data) => {
  //     component.currentError = currentError;
  //     const expectedResult: ScrollBarResult = data;
  //     const value = await component.loadCallback();
  //     expect(value).toEqual(expectedResult);
  //   });

  // using.cases([[{ category: 'not null' }], 1], [undefined, 0]).it('selectEntity', (entity, expectedCalls) => {
  //   spyOn((component as any).entityStore, 'dispatch').and.callFake(() => {});
  //   const spy = spyOn(component as any, 'mapEntity').and.callFake(() => {});

  //   component.selectEntity(entity);

  //   expect((component as any).entityStore.dispatch).toHaveBeenCalledWith(
  //     fromStateActions.changeSelectedEntity({ selectedEntity: component.product })
  //   );
  //   expect(spy).toHaveBeenCalledTimes(expectedCalls);
  // });

  it('disableUiInteractions', () => {
    const spy = spyOn(component.resetEntityListSubject, 'next');
    component.disableUiInteractions();
    expect(spy).toHaveBeenCalled;
  });
});
