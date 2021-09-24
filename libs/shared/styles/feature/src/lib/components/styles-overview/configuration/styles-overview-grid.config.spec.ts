import { TestBed } from '@angular/core/testing';
import { StylesOverviewGridColumnDefinition } from './styles-overview-grid-column-definition';
import { StylesOverviewGridConfig } from './styles-overview-grid.config';

describe('StylesOverviewGridConfig', () => {

  const stylesOverviewGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    pointStyle: {
      dataField: 'pointStyle',
    },
    strokeWidth: {
      dataField: 'strokeWidth',
    },
    drawingLength: {
      dataField: 'drawingLength',
    },
    highlighterWidth: {
      dataField: 'highlighterWidth',
    },
    linePattern: {
      dataField: 'linePattern',
    },
    pointSize: {
      dataField: 'pointSize',
    },
    lineColor: {
      dataField: 'lineColor',
    },
    highlighterColor: {
      dataField: 'highlighterColor',
    }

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
      'name', 'pointStyle', 'strokeWidth', 'highlighterWidth', 'linePattern', 'pointSize', 'lineColor', 'highlighterColor'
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