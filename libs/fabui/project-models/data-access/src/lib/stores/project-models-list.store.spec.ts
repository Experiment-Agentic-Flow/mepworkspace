import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';
import { IModel, SearchModelsResponse } from '@hcworkspace/fabui/project-models/models';
import { ProjectModelsService } from '../services/project-models.service';
import { FabricationModelsStore, NewModelsStore, OtherModelsStore } from './project-models-list.store';

const makeModel = (id: string) => ({ id }) as unknown as IModel;

const makeResponse = (overrides: Partial<SearchModelsResponse> = {}): SearchModelsResponse => ({
  data: [],
  pagination: { pageIndex: 0, pageSize: 20, hasNext: false, hasPrevious: false, totalItems: 0, totalPages: 1 },
  ...overrides,
});

describe('FabricationModelsStore', () => {
  let subject: InstanceType<typeof FabricationModelsStore>;
  let serviceMock: ProjectModelsService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.resetTestingModule();
    serviceMock = MockService(ProjectModelsService, {
      searchModelsByProject: jest.fn().mockReturnValue(EMPTY),
    });
    TestBed.configureTestingModule({
      providers: [FabricationModelsStore, { provide: ProjectModelsService, useValue: serviceMock }],
    });
    subject = TestBed.inject(FabricationModelsStore);
  });

  describe('initial state', () => {
    it('should have empty models when instantiated', () => {
      expect(subject.models()).toEqual([]);
    });

    it('should have loading false when instantiated', () => {
      expect(subject.loading()).toBe(false);
    });

    it('should have hasMore false when instantiated', () => {
      expect(subject.hasMore()).toBe(false);
    });

    it('should have null error when instantiated', () => {
      expect(subject.error()).toBeNull();
    });

    it('should have null projectId when instantiated', () => {
      expect(subject.projectId()).toBeNull();
    });
  });

  describe('loadPage', () => {
    it('should set loading true and clear models immediately when page is 0', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(EMPTY);

      subject.loadPage('proj-1', 0);

      expect(subject.loading()).toBe(true);
      expect(subject.models()).toEqual([]);
    });

    it('should set loading true but preserve models when page is greater than 0', () => {
      const existingModel = makeModel('existing');
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValueOnce(of(makeResponse({ data: [existingModel] })))
        .mockReturnValue(EMPTY);
      subject.loadPage('proj-1', 0);

      subject.loadPage('proj-1', 1);

      expect(subject.loading()).toBe(true);
      expect(subject.models()).toContain(existingModel);
    });

    it('should replace models on successful page 0 response', () => {
      const model1 = makeModel('m1');
      const model2 = makeModel('m2');
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse({ data: [model1, model2] })));

      subject.loadPage('proj-1', 0);

      expect(subject.models()).toEqual([model1, model2]);
      expect(subject.loading()).toBe(false);
    });

    it('should append models on successful response for page greater than 0', () => {
      const model1 = makeModel('m1');
      const model2 = makeModel('m2');
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValueOnce(
          of(makeResponse({ data: [model1], pagination: { pageIndex: 0, pageSize: 20, hasNext: true } }))
        )
        .mockReturnValue(
          of(makeResponse({ data: [model2], pagination: { pageIndex: 1, pageSize: 20, hasNext: false } }))
        );
      subject.loadPage('proj-1', 0);

      subject.loadPage('proj-1', 1);

      expect(subject.models()).toEqual([model1, model2]);
    });

    it('should update pagination from the response', () => {
      const pagination = {
        pageIndex: 0,
        pageSize: 20,
        hasNext: true,
        hasPrevious: false,
        totalItems: 40,
        totalPages: 2,
      };
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse({ pagination })));

      subject.loadPage('proj-1', 0);

      expect(subject.pagination()).toEqual(pagination);
    });

    it('should store the projectId when loadPage is called', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse()));

      subject.loadPage('proj-1', 0);

      expect(subject.projectId()).toBe('proj-1');
    });

    it('should send status=ingestionCompleted filter to service', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse()));

      subject.loadPage('proj-1', 0);

      expect(serviceMock.searchModelsByProject).toHaveBeenCalledWith(
        'proj-1',
        expect.objectContaining({
          search: {
            filters: {
              group: 'AND',
              conditions: [{ field: 'status', operator: 'eq', values: ['ingestionCompleted'] }],
            },
          },
        }),
        'project-models-list'
      );
    });

    it('should send the correct page index and page size to service', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse()));

      subject.loadPage('proj-1', 2);

      expect(serviceMock.searchModelsByProject).toHaveBeenCalledWith(
        'proj-1',
        expect.objectContaining({ pagination: { pageIndex: 2, pageSize: 20 } }),
        'project-models-list'
      );
    });

    it('should use empty array when response data is null', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse({ data: null })));

      subject.loadPage('proj-1', 0);

      expect(subject.models()).toEqual([]);
    });

    it('should fall back to empty pagination when response pagination is undefined', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of({ data: [] }));

      subject.loadPage('proj-1', 0);

      expect(subject.pagination()).toEqual({});
    });

    it('should set error message and clear loading when service call fails', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(throwError(() => new Error('Network error')));

      subject.loadPage('proj-1', 0);

      expect(subject.loading()).toBe(false);
      expect(subject.error()).toBe('Failed to load models');
    });
  });

  describe('loadMore', () => {
    it('should request the next page using the stored projectId', () => {
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValueOnce(of(makeResponse({ pagination: { pageIndex: 0, pageSize: 20, hasNext: true } })))
        .mockReturnValue(of(makeResponse({ pagination: { pageIndex: 1, pageSize: 20, hasNext: false } })));
      subject.loadPage('proj-1', 0);

      subject.loadMore();

      expect(serviceMock.searchModelsByProject).toHaveBeenCalledTimes(2);
      expect(serviceMock.searchModelsByProject).toHaveBeenLastCalledWith(
        'proj-1',
        expect.objectContaining({ pagination: expect.objectContaining({ pageIndex: 1 }) }),
        'project-models-list'
      );
    });

    it('should do nothing when loading is true', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(EMPTY);
      subject.loadPage('proj-1', 0);

      subject.loadMore();

      expect(serviceMock.searchModelsByProject).toHaveBeenCalledTimes(1);
    });

    it('should do nothing when projectId is null', () => {
      subject.loadMore();

      expect(serviceMock.searchModelsByProject).not.toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    it('should restore all state to initial values', () => {
      const model = makeModel('m1');
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValue(
          of(makeResponse({ data: [model], pagination: { pageIndex: 0, pageSize: 20, hasNext: true } }))
        );
      subject.loadPage('proj-1', 0);

      subject.reset();

      expect(subject.models()).toEqual([]);
      expect(subject.loading()).toBe(false);
      expect(subject.error()).toBeNull();
      expect(subject.projectId()).toBeNull();
      expect(subject.hasMore()).toBe(false);
    });
  });

  describe('hasMore', () => {
    it('should return true when pagination hasNext is true', () => {
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValue(of(makeResponse({ pagination: { hasNext: true } })));

      subject.loadPage('proj-1', 0);

      expect(subject.hasMore()).toBe(true);
    });

    it('should return false when pagination hasNext is false', () => {
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValue(of(makeResponse({ pagination: { hasNext: false } })));

      subject.loadPage('proj-1', 0);

      expect(subject.hasMore()).toBe(false);
    });

    it('should return false when response has no pagination', () => {
      jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of({ data: [] }));

      subject.loadPage('proj-1', 0);

      expect(subject.hasMore()).toBe(false);
    });
  });
});

describe('OtherModelsStore', () => {
  let subject: InstanceType<typeof OtherModelsStore>;
  let serviceMock: ProjectModelsService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.resetTestingModule();
    serviceMock = MockService(ProjectModelsService, {
      searchModelsByProject: jest.fn().mockReturnValue(EMPTY),
    });
    TestBed.configureTestingModule({
      providers: [OtherModelsStore, { provide: ProjectModelsService, useValue: serviceMock }],
    });
    subject = TestBed.inject(OtherModelsStore);
  });

  it('should send status!=ingestionCompleted AND status!=new filters to service', () => {
    jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse()));

    subject.loadPage('proj-1', 0);

    expect(serviceMock.searchModelsByProject).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({
        search: {
          filters: {
            group: 'AND',
            conditions: [
              { field: 'status', operator: 'ne', values: ['ingestionCompleted'] },
              { field: 'status', operator: 'ne', values: ['new'] },
            ],
          },
        },
      }),
      'project-models-list'
    );
  });
});

describe('NewModelsStore', () => {
  let subject: InstanceType<typeof NewModelsStore>;
  let serviceMock: ProjectModelsService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.resetTestingModule();
    serviceMock = MockService(ProjectModelsService, {
      searchModelsByProject: jest.fn().mockReturnValue(EMPTY),
    });
    TestBed.configureTestingModule({
      providers: [NewModelsStore, { provide: ProjectModelsService, useValue: serviceMock }],
    });
    subject = TestBed.inject(NewModelsStore);
  });

  describe('initial state', () => {
    it('should have empty models when instantiated', () => {
      expect(subject.models()).toEqual([]);
    });

    it('should have loading false when instantiated', () => {
      expect(subject.loading()).toBe(false);
    });

    it('should have hasMore false when instantiated', () => {
      expect(subject.hasMore()).toBe(false);
    });

    it('should have null error when instantiated', () => {
      expect(subject.error()).toBeNull();
    });

    it('should have null projectId when instantiated', () => {
      expect(subject.projectId()).toBeNull();
    });
  });

  it('should send status=new filter to service', () => {
    jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse()));

    subject.loadPage('proj-1', 0);

    expect(serviceMock.searchModelsByProject).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({
        search: {
          filters: {
            group: 'AND',
            conditions: [{ field: 'status', operator: 'eq', values: ['new'] }],
          },
        },
      }),
      'project-models-list'
    );
  });

  it('should replace models on successful page 0 response', () => {
    const model1 = makeModel('m1');
    jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(of(makeResponse({ data: [model1] })));

    subject.loadPage('proj-1', 0);

    expect(subject.models()).toEqual([model1]);
    expect(subject.loading()).toBe(false);
  });

  it('should set error message and clear loading when service call fails', () => {
    jest.spyOn(serviceMock, 'searchModelsByProject').mockReturnValue(throwError(() => new Error('Network error')));

    subject.loadPage('proj-1', 0);

    expect(subject.loading()).toBe(false);
    expect(subject.error()).toBe('Failed to load models');
  });

  describe('reset', () => {
    it('should restore all state to initial values', () => {
      const model = makeModel('m1');
      jest
        .spyOn(serviceMock, 'searchModelsByProject')
        .mockReturnValue(
          of(makeResponse({ data: [model], pagination: { pageIndex: 0, pageSize: 20, hasNext: true } }))
        );
      subject.loadPage('proj-1', 0);

      subject.reset();

      expect(subject.models()).toEqual([]);
      expect(subject.loading()).toBe(false);
      expect(subject.error()).toBeNull();
      expect(subject.projectId()).toBeNull();
      expect(subject.hasMore()).toBe(false);
    });
  });
});
