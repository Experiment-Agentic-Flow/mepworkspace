import { TestBed } from '@angular/core/testing';
import { JobsPageStatusColumnDefinition } from './jobs-page-status-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { StatusCellTemplateComponent } from './templates/status-cell-template/status-cell-template.component';

describe('JobsPageStatusColumnDefinition', () => {
  let service: JobsPageStatusColumnDefinition;
  let mockTranslocoService: any;

  beforeEach(() => {
    mockTranslocoService = {
      translate: jasmine.createSpy('translate').and.callFake((key) => key)
    };

    TestBed.configureTestingModule({
      providers: [
        JobsPageStatusColumnDefinition,
        { provide: TranslocoService, useValue: mockTranslocoService }
      ]
    });

    service = TestBed.inject(JobsPageStatusColumnDefinition);
  });

  it('should initialize status column options', () => {
    const expected = {
      dataField: 'status',
      caption: 'mepEstimates.estimates.grid.status',
      cssClass: 'read-only-cell',
      allowSorting: false,
      allowSearch: true,
      allowFiltering: false,
      width: '20%',
      customCellTemplate: {
        templateName: 'statusCellTemplate',
        component: StatusCellTemplateComponent,
      },
    };

    Object.keys(expected).forEach(key => {
      expect(service.status[key]).toEqual(expected[key]);
    });
  });
});