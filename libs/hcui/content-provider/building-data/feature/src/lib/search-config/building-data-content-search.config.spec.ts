import { TestBed } from '@angular/core/testing';
import { BuildingDataSearchAdapter } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { BuildingDataContentSearchConfig } from './building-data-content-search.config';

describe('BuildingDataContentSearchConfig', () => {
  const translocoServiceStub = {
    selectTranslate(key) {
      return of('');
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BuildingDataContentSearchConfig,
        { provide: BuildingDataSearchAdapter, useFactory: () => MockService(BuildingDataSearchAdapter) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataContentSearchConfig);
    expect(subject).toBeDefined();
  });

  describe('getGridColumns()', () => {
    it('should return all the columns', () => {
      const subject = TestBed.inject(BuildingDataContentSearchConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      expect(columnDefs.length).toEqual(6);
    });
  });
});
