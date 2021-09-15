import { TestBed } from '@angular/core/testing';
import { NewDrawingListGridColumnDefinition } from './new-drawing-list-grid-column-definition';
import { NewDrawingListGridConfig } from './new-drawing-list-grid.config';

describe('NewDrawingListGridConfig', () => {

  const NewDrawingListGridColumnDefinitionMock = {
    selection: {
      dataField: ''
    },

    thumbnailPath: {
      dataField: 'thumbnailPath',
    },
    name: {
      dataField: 'originalFileName',
    },
    hasAnnotations: {
      dataField: 'hasAnnotations',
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NewDrawingListGridConfig,
        { provide: NewDrawingListGridColumnDefinition, useValue: NewDrawingListGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(NewDrawingListGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = [
      '',
      'thumbnailPath',
      'originalFileName',
      'hasAnnotations',
      'status',
      'scale',
      'createdDate'
    ];
    const config = TestBed.inject(NewDrawingListGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(NewDrawingListGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(NewDrawingListGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
