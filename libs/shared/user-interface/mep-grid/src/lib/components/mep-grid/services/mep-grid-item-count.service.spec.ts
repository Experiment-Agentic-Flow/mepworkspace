import { TestBed } from '@angular/core/testing';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { MepGridItemCountService } from './mep-grid-item-count.service';

describe('MepGridItemCountService', () => {
  let service: MepGridItemCountService;

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [MepGridItemCountService],
    });
    service = TestBed.inject(MepGridItemCountService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit 0 by default', () => {
    let latestCount: number | undefined;

    const subscription = service.totalCount$.subscribe((count) => {
      latestCount = count;
    });

    expect(latestCount).toBe(0);

    subscription.unsubscribe();
  });

  it('should emit array length when attaching an array datasource', () => {
    let latestCount = -1;

    const subscription = service.totalCount$.subscribe((count) => {
      latestCount = count;
    });

    service.attach([{ id: 1 }, { id: 2 }, { id: 3 }]);

    expect(latestCount).toBe(3);

    subscription.unsubscribe();
  });

  it('should subscribe to DataSource store loaded event and emit totalCount', () => {
    let loadedHandler: (result?: { totalCount?: number }) => void = () => undefined;
    const storeMock = {
      on: jest.fn().mockImplementation((eventName, eventCallback) => {
        if (eventName === 'loaded') {
          loadedHandler = eventCallback;
        }
      }),
    };
    const dataSource = new DataSource([]);
    jest.spyOn(dataSource, 'store').mockReturnValue(storeMock as any);

    let latestCount = -1;
    const subscription = service.totalCount$.subscribe((count) => {
      latestCount = count;
    });

    service.attach(dataSource);
    loadedHandler({ totalCount: 5 });

    expect(storeMock.on).toHaveBeenCalledWith('loaded', expect.any(Function));
    expect(latestCount).toBe(5);

    subscription.unsubscribe();
  });

  it('should subscribe to DataSource store loaded event and emit data count if it contains array', () => {
    let loadedHandler: (result?: { totalCount?: number }) => void = () => undefined;
    const storeMock = {
      on: jest.fn().mockImplementation((eventName, eventCallback) => {
        if (eventName === 'loaded') {
          loadedHandler = eventCallback;
        }
      }),
    };
    const dataSource = new DataSource([]);
    jest.spyOn(dataSource, 'store').mockReturnValue(storeMock as any);

    let latestCount = -1;
    const subscription = service.totalCount$.subscribe((count) => {
      latestCount = count;
    });

    service.attach(dataSource);
    loadedHandler([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }] as any);

    expect(storeMock.on).toHaveBeenCalledWith('loaded', expect.any(Function));
    expect(latestCount).toBe(4);

    subscription.unsubscribe();
  });

  it('should subscribe to CustomStore loaded event and emit totalCount', () => {
    let loadedHandler: (result?: { totalCount?: number }) => void = () => undefined;
    const customStore = new CustomStore({
      key: 'id',
      load: () => Promise.resolve([]),
    });
    (customStore as any).on = jest.fn().mockImplementation((eventName, eventCallback) => {
      if (eventName === 'loaded') {
        loadedHandler = eventCallback;
      }
    });

    let latestCount = -1;
    const subscription = service.totalCount$.subscribe((count) => {
      latestCount = count;
    });

    service.attach(customStore);
    loadedHandler({ totalCount: 7 });

    expect((customStore as any).on).toHaveBeenCalledWith('loaded', expect.any(Function));
    expect(latestCount).toBe(7);

    subscription.unsubscribe();
  });

  it('should ignore invalid totalCount values', () => {
    let loadedHandler: (result?: { totalCount?: number }) => void = () => undefined;
    const storeMock = {
      on: jest.fn().mockImplementation((eventName, eventCallback) => {
        if (eventName === 'loaded') {
          loadedHandler = eventCallback;
        }
      }),
    };
    const dataSource = new DataSource([]);
    jest.spyOn(dataSource, 'store').mockReturnValue(storeMock as any);

    let latestCount = -1;
    const subscription = service.totalCount$.subscribe((count) => {
      latestCount = count;
    });

    service.attach(dataSource);
    loadedHandler({ totalCount: 2 });
    loadedHandler({ totalCount: -1 });
    loadedHandler({ totalCount: Number.NaN });
    loadedHandler({ totalCount: Number.POSITIVE_INFINITY });
    loadedHandler({});

    expect(latestCount).toBe(2);

    subscription.unsubscribe();
  });

  it('should attach only once for the same store target', () => {
    const storeMock = {
      on: jest.fn(),
    };
    const dataSource = new DataSource([]);
    jest.spyOn(dataSource, 'store').mockReturnValue(storeMock as any);

    service.attach(dataSource);
    service.attach(dataSource);

    expect(storeMock.on).toHaveBeenCalledTimes(1);
  });

  describe('update()', () => {
    it('should emit the provided count', () => {
      let latestCount = -1;
      const subscription = service.totalCount$.subscribe((count) => {
        latestCount = count;
      });

      service.update(7);

      expect(latestCount).toBe(7);
      subscription.unsubscribe();
    });

    it('should emit 0', () => {
      let latestCount = -1;
      const subscription = service.totalCount$.subscribe((count) => {
        latestCount = count;
      });

      service.update(0);

      expect(latestCount).toBe(0);
      subscription.unsubscribe();
    });

    it('should not emit for negative values', () => {
      let latestCount = -99;
      const subscription = service.totalCount$.subscribe((count) => {
        latestCount = count;
      });

      service.update(-1);

      expect(latestCount).toBe(0); // default initial value, not -1
      subscription.unsubscribe();
    });
  });
});
