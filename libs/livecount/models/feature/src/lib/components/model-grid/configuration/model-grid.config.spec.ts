import { TestBed } from '@angular/core/testing';
import { ModelGridColumnDefinition } from './model-grid-column-definition';
import { ModelGridConfig } from './model-grid.config';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('ModelGridConfig', () => {
  let hasModelVersionsFeatureFlag = true;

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
    version: {
      dataField: 'version',
    },
    versionIcon: {
      dataField: 'newestAvailableVersion',
    },
    status: {
      dataField: 'status',
    },
    uploaded: {
      dataField: 'createdDate',
    },
    showHidePreviousVersions: {
      dataField: 'previousVersions',
    },
  };

  const featureFlagsApiStub = {
    getFlagStatus: jest.fn(() => () => hasModelVersionsFeatureFlag),
  };

  const authenticateApiStub = MockService(AuthenticateApi, {
    userId$: EMPTY,
  });

  beforeEach(() => {
    hasModelVersionsFeatureFlag = true;
    featureFlagsApiStub.getFlagStatus.mockClear();

    TestBed.configureTestingModule({
      providers: [
        ModelGridConfig,
        { provide: ModelGridColumnDefinition, useValue: ModelGridColumnDefinitionMock },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns when model versions feature flag is enabled', () => {
    const dataFields = [
      '',
      'thumbnailPath',
      'name',
      'version',
      'newestAvailableVersion',
      'status',
      'createdDate',
      'previousVersions',
    ];
    const config = TestBed.inject(ModelGridConfig);

    expect(featureFlagsApiStub.getFlagStatus).toHaveBeenCalledWith('LC_3DQTO_ModelVersions');
    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should not include version column when model versions feature flag is disabled', () => {
    hasModelVersionsFeatureFlag = false;
    const dataFields = ['', 'thumbnailPath', 'name', 'status', 'createdDate'];
    const config = TestBed.inject(ModelGridConfig);

    expect(featureFlagsApiStub.getFlagStatus).toHaveBeenCalledWith('LC_3DQTO_ModelVersions');
    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
    expect(config.options.columns.some((column) => column.dataField === 'version')).toEqual(false);
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ModelGridConfig);
    const spy = jest.spyOn(config, 'getGridOptions');
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });

  it('should set grid state key with user id', () => {
    const authenticateApiStub = TestBed.inject(AuthenticateApi);
    authenticateApiStub.userId$ = of('1');

    const config = TestBed.inject(ModelGridConfig);
    expect(config.options).toBeDefined();
    expect(config.options.stateStoring.storageKey).toEqual('models-grid-user-state-1');
  });

  it('should use localStorage type for stateStoring', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config.options.stateStoring.type).toEqual('localStorage');
  });

  it('should have stateStoring enabled', () => {
    const config = TestBed.inject(ModelGridConfig);
    expect(config.options.stateStoring.enabled).toEqual(true);
  });
});
