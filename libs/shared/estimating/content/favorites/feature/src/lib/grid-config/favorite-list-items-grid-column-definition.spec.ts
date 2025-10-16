import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FavoriteItemsGridColumnDefinition } from './favorite-list-items-grid-column-definition';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { EMPTY, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';

describe('FavoriteListItemsGridColumnDefinition', () => {
  beforeEach(waitForAsync(() => {
    const stateService = MockService(StateService, {
      isUkLicense$: EMPTY,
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
      providers: [FavoriteItemsGridColumnDefinition, { provide: StateService, useValue: stateService }],
    });
  }));

  it('should create', () => {
    const subject = TestBed.inject(FavoriteItemsGridColumnDefinition);
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const subject = TestBed.inject(FavoriteItemsGridColumnDefinition);
    const columns = subject.getColumns();
    const expectedDataFields = [
      'itemProps.catalogNumber',
      'description',
      'itemProps.size',
      'itemProps.installationType',
      'itemProps.itemType',
      'itemProps.material',
      'itemProps.color',
      'itemProps.finish',
      'itemProps.manufacturerName',
      'source',
    ];
    const actualDataFields = columns.map((c) => c.dataField);
    expect(actualDataFields).toEqual(expectedDataFields);
  });

  describe('Item Source calculateCellValue', () => {
    it('should return Luckins when source is TopazComponent and isUkLicense is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isUkLicense$ = of(true);
      const subject = TestBed.inject(FavoriteItemsGridColumnDefinition);
      const columns = subject.getColumns();
      const itemSourceColumn = columns.find((c) => c.dataField === 'source');
      expect(itemSourceColumn.calculateCellValue({ source: 'TopazComponent' })).toEqual(
        `${featureScopeName}.source.Luckins`
      );
    });

    it('should return TopazComponent when source is TopazComponent and isUkLicense is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isUkLicense$ = of(false);
      const subject = TestBed.inject(FavoriteItemsGridColumnDefinition);
      const columns = subject.getColumns();
      const itemSourceColumn = columns.find((c) => c.dataField === 'source');
      expect(itemSourceColumn.calculateCellValue({ source: 'TopazComponent' })).toEqual(
        `${featureScopeName}.source.TopazComponent`
      );
    });
  });
});
