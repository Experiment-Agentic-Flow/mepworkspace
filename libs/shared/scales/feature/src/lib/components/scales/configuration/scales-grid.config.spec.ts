import { TestBed } from '@angular/core/testing';
import { ScalesGridColumnDefinition } from './scales-grid-column-definition';
import { ScalesGridConfig } from './scales-grid.config';

describe('ScalesGridConfig', () => {

  const scalesGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    screenLength: {
      dataField: 'screenLength',
    },
    drawingLength: {
      dataField: 'drawingLength',
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ScalesGridConfig,
        { provide: ScalesGridColumnDefinition, useValue: scalesGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ScalesGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = [
      'name',
      'screenLength',
      'drawingLength'
    ];
    const config = TestBed.inject(ScalesGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
    expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ScalesGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ScalesGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });

});