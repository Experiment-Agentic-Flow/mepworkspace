import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { JobsPageStatusColumnDefinition } from './jobs-page-status-column-definition';
import { StatusCellTemplateComponent } from './templates/status-cell-template/status-cell-template.component';

describe('TakeoffItemGridColumnDefinition', () => {
  beforeEach(() => {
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
    });
  });

  describe('project jobs status column', () => {
    const status = {
        propertyName: 'status',
        expected: {
          width: '20%',
          dataField: 'status',
          name: 'status',
          dataType: 'string',
          allowFiltering: false,
          customEditCellTemplate: {
            templateName: 'statusCellTemplate',
            component: StatusCellTemplateComponent,
          },
        },
      }
    it('should return status column definition', () => {
      const transloco = TestBed.inject(TranslocoService);
      const definitions = TestBed.inject(JobsPageStatusColumnDefinition);

      Object.keys(status.expected).forEach(key => {
        expect(definitions.status[key]).toEqual(status.expected[key]);
    })
  });
});
});
