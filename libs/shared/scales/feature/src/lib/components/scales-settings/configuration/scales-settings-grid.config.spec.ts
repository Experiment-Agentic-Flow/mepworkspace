import { TestBed } from '@angular/core/testing';
import { ScalesSettingsGridColumnDefinition } from './scales-settings-grid-column-definition';
import { ScalesSettingsGridConfig } from './scales-settings-grid.config';

describe('ScalesSettingsGridConfig', () => {

  const scalesSettingsGridColumnDefinitionMock = {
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
        ScalesSettingsGridConfig,
        { provide: ScalesSettingsGridColumnDefinition, useValue: scalesSettingsGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ScalesSettingsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = [
      'name',
      'screenLength',
      'drawingLength'
    ];
    const config = TestBed.inject(ScalesSettingsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ScalesSettingsGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ScalesSettingsGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });

});