import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { DrawingGridConfig } from './drawing-grid.config';

describe('DrawingGridConfig', () => {
  const DrawingGridColumnDefinitionMock = {
    highlighter: {
      dataField: 'highlighter',
    },
    selection: {
      dataField: '',
    },

    thumbnailPath: {
      dataField: 'thumbnailPath',
    },
    name: {
      dataField: 'originalFileName',
    },
    versionText: {
      dataField: 'V1',
    },
    hasAnnotations: {
      dataField: 'hasAnnotations',
    },
    hasAIDetections: {
      dataField: 'hasPendingAIDetection',
    },
    status: {
      dataField: 'status',
    },
    scale: {
      dataField: 'scale',
    },
    uploaded: {
      dataField: 'createdDate',
    },
    showHidePreviousVersions: {
      dataField: 'previousVersions',
    },
    blank1: {
      dataField: 'blank1',
    },
  };

  const LicenseFacadeStub = {
    featureFlagData$: of({
      TruEst_LC_DrawingVersioning: true,
    }),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingGridConfig,
        { provide: DrawingGridColumnDefinition, useValue: DrawingGridColumnDefinitionMock },
        { provide: LicenseFacade, useValue: LicenseFacadeStub },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(DrawingGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns including drawing version if the feature flag is true ', () => {
    const dataFields = [
      'highlighter',
      '',
      'thumbnailPath',
      'originalFileName',
      'V1',
      'hasAnnotations',
      'hasPendingAIDetection',
      'status',
      'scale',
      'createdDate',
      'previousVersions',
      'blank1',
    ];
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_LC_DrawingVersioning: true });
    const config = TestBed.inject(DrawingGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right columns not including drawing version if the feature flag is false ', () => {
    const dataFields = [
      '',
      'thumbnailPath',
      'originalFileName',
      'hasAnnotations',
      'hasPendingAIDetection',
      'status',
      'scale',
      'createdDate',
    ];
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_LC_DrawingVersioning: false });
    const config = TestBed.inject(DrawingGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(DrawingGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(DrawingGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
