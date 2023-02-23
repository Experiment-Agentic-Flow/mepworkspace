import { TestBed } from '@angular/core/testing';
import { StylesOverviewGridColumnDefinition } from './styles-overview-grid-column-definition';
import { StylesOverviewGridConfig } from './styles-overview-grid.config';

describe('StylesOverviewGridConfig', () => {
  const stylesOverviewGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    industries: {
      dataField: 'industries',
    },
    pointStyle: {
      dataField: 'pointStyle',
    },
    pointSize: {
      dataField: 'pointSize',
    },
    strokeWidth: {
      dataField: 'strokeWidth',
    },
    lineColor: {
      dataField: 'lineColor',
    },
    linePattern: {
      dataField: 'linePattern',
    },
    highlighterColor: {
      dataField: 'highlighterColor',
    },
    highlighterWidth: {
      dataField: 'highlighterWidth',
    },
    fillColor: {
      dataField: 'fillColor',
    },
    pointColor: {
      dataField: 'pointColor',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StylesOverviewGridConfig,
        { provide: StylesOverviewGridColumnDefinition, useValue: stylesOverviewGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(StylesOverviewGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = [
      'name',
      'industries',
      'pointStyle',
      'pointSize',
      'strokeWidth',
      'lineColor',
      'linePattern',
      'highlighterColor',
      'highlighterWidth',
      'fillColor',
      'pointColor',
    ];
    const config = TestBed.inject(StylesOverviewGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(StylesOverviewGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(StylesOverviewGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
