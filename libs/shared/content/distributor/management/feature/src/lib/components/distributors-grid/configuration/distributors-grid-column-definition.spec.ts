import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { DistributorAddressCellTemplateComponent } from '@hcworkspace/shared/content/distributor/shared/ui';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DistributorActionsCellTemplateComponent } from '../templates/distributor-actions-cell-template.component';
import { RelationshipStatusCellTemplateComponent } from '../templates/relationship-status-cell-template.component';

describe('DistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      showRelationsAdditionalColumns$: EMPTY,
    });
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
        DistributorsGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'distributor.name',
          sortIndex: 0,
          sortOrder: 'asc',
        },
      },
      {
        propertyName: 'distributorAddress',
        expected: {
          dataField: 'distributorAddress',
          customCellTemplate: {
            templateName: 'addressTemplate',
            component: DistributorAddressCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'emailAddresses',
        expected: {
          dataField: 'emailAddresses',
          visible: true
        },
      },
      {
        propertyName: 'vendorCode',
        expected: {
          dataField: 'erpVendorCode',
          visible: true
        },
      },
      {
        propertyName: 'statusUtc',
        expected: {
          dataType: 'datetime',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          customCellTemplate: {
            templateName: 'statusTemplate',
            component: RelationshipStatusCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'actions',
        expected: {
          dataField: 'actions',
          customCellTemplate: {
            templateName: 'actionsTemplate',
            component: DistributorActionsCellTemplateComponent,
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        const stateService = TestBed.inject(StateService);
        stateService.showRelationsAdditionalColumns$ = of(true);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DistributorsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    it('should use addressTemplate as the customCellTemplate for distributorAddress column', () => {
      const definitions = TestBed.inject(DistributorsGridColumnDefinition);

      expect(definitions.distributorAddress.customCellTemplate.templateName).toEqual('addressTemplate');
    });

    it('should use statusTemplate as the customCellTemplate for status column', () => {
      const definitions = TestBed.inject(DistributorsGridColumnDefinition);

      expect(definitions.status.customCellTemplate.templateName).toEqual('statusTemplate');
    });
  });
});
