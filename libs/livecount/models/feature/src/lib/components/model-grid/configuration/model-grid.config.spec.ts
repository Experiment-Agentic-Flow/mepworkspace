import { TestBed } from '@angular/core/testing';
import { ModelGridColumnDefinition } from './model-grid-column-definition';
import { ModelGridConfig } from './model-grid.config';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

describe('ModelGridConfig', () => {
  const ModelGridColumnDefinitionMock = {
    selection: {
      dataField: '',
    },

    thumbnailPath: {
      dataField: 'thumbnailPath',
    },
    name: {
      dataField: 'name',
    },
    status: {
      dataField: 'status',
    },
    uploaded: {
      dataField: 'createdDate',
    },
  };
  const stateServiceStub = MockService(StateService, {
    userId$: EMPTY,
  })

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ModelGridConfig, { provide: ModelGridColumnDefinition, useValue: ModelGridColumnDefinitionMock },
        { provide: StateService, useFactory: () => stateServiceStub }],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['', 'thumbnailPath', 'name', 'status', 'createdDate'];
    const config = TestBed.inject(ModelGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ModelGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });

  it('should set grid state key with user id',()=>{
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.userId$ = of('1');

    const config = TestBed.inject(ModelGridConfig);
    expect(config.options).toBeDefined();
    expect(config.options.stateStoring.storageKey).toEqual("models-grid-user-state-1")

  });
});
