import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DistributorStatusCellTemplateComponent } from '../templates/distributor-status-cell-template.component';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { DistributorAddressCellTemplateComponent } from '@hcworkspace/shared/content/distributor/shared/ui';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

describe('DistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      isVendorCodeVisible$: EMPTY,
    });
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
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
        propertyName: 'vendorCode',
        expected: {
          dataField: 'vendorCode',
          allowEditing: true,
          editCellTemplate: 'text',
          editorOptions: {
            maxLength: null
          },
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
            component: DistributorStatusCellTemplateComponent,
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        const stateService = TestBed.inject(StateService);
        stateService.isVendorCodeVisible$ = of(true);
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
    it('should provide the right columns to item list grid when isVendorCodeVisible is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(true);

      const config = TestBed.inject(DistributorsGridColumnDefinition);

      expect(config.vendorCode.visible).toEqual(true);
    });
    it('should provide the right columns to item list grid when isVendorCodeVisible is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(false);

      const config = TestBed.inject(DistributorsGridColumnDefinition);

      expect(config.vendorCode.visible).toEqual(false);
    });
  });
});
