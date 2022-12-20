import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './assembly-details-grid-config';

describe('AssemblyDetailsGridConfig', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      access3DViewer$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyDetailsGridConfig,
        AssemblyDetailsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['itemDescription', 'size', 'base', 'quantity.value'];
    const config = TestBed.inject(AssemblyDetailsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(AssemblyDetailsGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });
});
