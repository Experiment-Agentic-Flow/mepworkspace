import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { VersionDrawingsLinkedGridColumnDefinition } from './version-drawings-linked-grid-column-definition';
import { VersionDrawingsLinkedGridConfig } from './version-drawings-linked-grid.config';

describe('VersionDrawingsLinkedGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        VersionDrawingsLinkedGridConfig,
        VersionDrawingsLinkedGridColumnDefinition,
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(VersionDrawingsLinkedGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['drawingNamesTooltip', 'showUnlinkButton'];
    const config = TestBed.inject(VersionDrawingsLinkedGridConfig);

    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });
  });
});
