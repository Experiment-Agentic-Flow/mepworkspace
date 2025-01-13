import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { ManageAnnotationLayersGridConfig } from './manage-annotation-layer.grid.config';
import { ManageAnnotationLayersGridColumnDefinition } from './manage-annotation-layer.column.definition';

describe('ManageAnnotationLayersGridConfig', () => {
  const ColumnDefinitionMock = {
    name: {
      dataField: 'nameField',
    },
    defaultStyle: {
      dataField: 'defaultStyle',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        ManageAnnotationLayersGridConfig,
        { provide: ManageAnnotationLayersGridColumnDefinition, useValue: ColumnDefinitionMock },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(ManageAnnotationLayersGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['nameField', 'defaultStyle'];
    const config = TestBed.inject(ManageAnnotationLayersGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ManageAnnotationLayersGridConfig);
    const spy = jest.spyOn(config, 'getGridOptions');
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
