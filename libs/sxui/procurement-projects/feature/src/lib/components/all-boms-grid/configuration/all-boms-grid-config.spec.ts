import { MockService } from 'ng-mocks';
import { AllBomsGridColumnDefinition } from './all-boms-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AllBomsGridConfig } from './all-boms-grid-config';

describe('AllBomsGridConfig', () => {
  beforeEach(() => {
    const gridColumnDefinitionStub = MockService(AllBomsGridColumnDefinition, {
      bomName: {
        dataField: 'bomName',
      },
      projectName: {
        dataField: 'projectName',
      },
      lastUpdatedDate: {
        dataField: 'lastUpdatedDate',
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AllBomsGridConfig,
        { provide: AllBomsGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
      ],
    });
  });

  it('should provide the right columns to BOM grid', () => {
    const dataFields = [
      'bomName',
      'projectName',
      'lastUpdatedDate'
    ];
    const config = TestBed.inject(AllBomsGridConfig);

    expect(config.getGridColumns().length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.getGridColumns()[index].dataField).toEqual(dataField);
    });
  });
});
