/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersState } from '../../+state/hangers.reducer';
import {
  getDistributionPreferences,
  getSpinnerLabel,
  getSpinnerVisible,
  getValidSelection,
  getWarningVisible,
} from '../../+state/hangers.selectors';
import { FooterComponent } from './footer.component';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

const mockedState = {
  accessToken: '',
  sessionId: '',
  distributionKey: '',
  progressStatus: '',
  prepareStatus: '',
  issues: [],
  platformURL: '',
  hangersOptions: {
    TableName: '',
    EqualDistances: false,
    DistanceFromFitting: 0.0,
  },
  table: {
    id: '1',
    presetName: 'dummy',
    distributionDimensionsList: [
      { diameter: 1, maxHangersDistance: 2 },
      { diameter: 10, maxHangersDistance: 23 },
    ],
  },
  tables: [
    {
      id: '1',
      presetName: 'dummy',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 2 },
        { diameter: 10, maxHangersDistance: 23 },
      ],
    },
    {
      id: '2',
      presetName: 'dummytwo',
      distributionDimensionsList: [
        { diameter: 5, maxHangersDistance: 78 },
        { diameter: 1, maxHangersDistance: 25 },
      ],
    },
  ],
  hangersOptionsLoaded: false,
  validSelection: false,
  distributionPreferences: { equalDistances: false, distanceFromFitting: 0, tableId: '1' },
  spinnerLabel: '',
  spinnerVisible: false,
  warningVisible: false,
};

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;
  let store: MockStore<HangersState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, StoreModule.forRoot({})],
      declarations: [FooterComponent],
      providers: [
        Store,
        provideMockStore({ initialState: mockedState }),
        DotNetRequestMessageService,
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    });
    store = TestBed.inject<Store<HangersState>>(Store) as MockStore<HangersState>;
    store.setState({
      ...mockedState,
    });
    store.refreshState();
    jest.clearAllTimers();
    jest.useFakeTimers({ legacyFakeTimers: true });
    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    store.overrideSelector(getValidSelection, true);
    store.overrideSelector(getSpinnerLabel, 'dummy');
    store.overrideSelector(getSpinnerVisible, false);
    store.overrideSelector(getWarningVisible, false);
    store.overrideSelector(getDistributionPreferences, <DistributionPreferences>{
      distanceFromFitting: 100,
      equalDistances: true,
      tableId: '3',
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    jest.clearAllTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send place command', () => {
    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const requestHandlerSpy = jest.spyOn(requestHandler, 'sendRequestAsync').mockReturnValue(
      Promise.resolve({
        result: {
          item1: 'dummy-access-token',
          item2: 'dummy-sessionId',
        },
      })
    );

    component.sendPlaceRequest();

    jest.advanceTimersByTime(51);
    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
  });

  it('should change spinner visibility to false', () => {
    component.spinnerVisible = true;

    store.setState({
      ...mockedState,
      spinnerVisible: undefined,
    });

    store.overrideSelector(getSpinnerVisible, undefined);

    store.refreshState();

    fixture.detectChanges();

    expect(component.spinnerVisible).toEqual(false);
  });

  it('should change spinner visibility to false', () => {
    component.warningVisible = true;

    store.setState({
      ...mockedState,
      warningVisible: undefined,
    });

    store.overrideSelector(getWarningVisible, undefined);

    store.refreshState();

    fixture.detectChanges();

    expect(component.warningVisible).toEqual(false);
  });

  it('should send cancel command', () => {
    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const requestHandlerSpy = jest
      .spyOn(requestHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve('response'));

    component.sendCancelRequest();

    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
  });

  it('should send place command - failed', async () => {
    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const requestHandlerSpy = jest
      .spyOn(requestHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve({ result: null }));

    const consoleSpy = jest.spyOn(window.console, 'log');

    component.sendPlaceRequest();

    jest.advanceTimersByTime(51);
    await requestHandlerSpy.mock.results[requestHandlerSpy.mock.results.length - 1].value;
    expect(consoleSpy).toHaveBeenCalled();
    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
  });

  it('should send cancel command - failed', async () => {
    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const requestHandlerSpy = jest.spyOn(requestHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(null));
    const consoleSpy = jest.spyOn(window.console, 'log');

    component.sendCancelRequest();

    await requestHandlerSpy.mock.results[requestHandlerSpy.mock.results.length - 1].value;
    expect(consoleSpy).toHaveBeenCalled();
    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
  });
});
