import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MockModule } from 'ng-mocks';

import { StateService } from '../../../application-services/state.service';
import { Style } from '@hcworkspace/data-models/estimate-models';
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
    const stateServiceStub = {
      styles$: of([]),
    };
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), TranslocoTestingModule],
      providers: [
        ManageAnnotationLayersGridConfig,
        { provide: ManageAnnotationLayersGridColumnDefinition, useValue: ColumnDefinitionMock }
      ]
    });
  });

  it('should create', () => {
    const config = TestBed.inject(ManageAnnotationLayersGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = [
      'nameField',
      'defaultStyle',
    ];
    const config = TestBed.inject(ManageAnnotationLayersGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ManageAnnotationLayersGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });
});
