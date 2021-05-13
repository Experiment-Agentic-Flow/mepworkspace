import { TestBed } from '@angular/core/testing';
import { ContractStatus } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { ContractsListColumnDefinition } from './contracts-list-column-definition';

describe('ContractsListColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        ContractsListColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure contract list columns', () => {
    const cases = [
      {
        propertyName: 'contractId',
        expected: {
          dataField: 'contractId',
          width: '15%',
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          width: '15%',
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          width: '40%',
        },
      },
      {
        propertyName: 'createdDate',
        expected: {
          dataField: 'createdDate',
          width: '15%',
          sortIndex: 0,
          sortOrder: 'desc',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          width: '15%',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ContractsListColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Customize Text', () => {
    it('should show creation date based on the browser language', () => {
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeDate');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'getActiveLang').and.returnValue('en-US');
      const contractsListColumnDefinition = TestBed.inject(ContractsListColumnDefinition);

      const createdDate = new Date();
      contractsListColumnDefinition.createdDate.customizeText({ value: createdDate });

      expect(translocoLocaleService.localizeDate).toHaveBeenCalledWith(createdDate, 'en-US');
    });

    describe('Translate contract statuses', () => {
      [
        {
          contractStatus: ContractStatus.InProgress,
          translation: { key: 'contracts.contractStatuses.inProgress', value: 'In Progress' },
        },
        {
          contractStatus: ContractStatus.Complete,
          translation: { key: 'contracts.contractStatuses.complete', value: 'Complete' },
        },
        {
          contractStatus: ContractStatus.OnHold,
          translation: { key: 'contracts.contractStatuses.onHold', value: 'On Hold' },
        },
      ].forEach((contractStatus) => {
        it(`should translate the contract status "${contractStatus.contractStatus}"`, () => {
          const translocoService = TestBed.inject(TranslocoService);
          spyOn(translocoService, 'translate').and.callFake((key) => {
            if (key === contractStatus.translation.key) {
              return <any>contractStatus.translation.value;
            }
          });

          const contractsListColumnDefinition = TestBed.inject(ContractsListColumnDefinition);

          expect(contractsListColumnDefinition.status.customizeText({ value: contractStatus.contractStatus })).toEqual(
            contractStatus.translation.value
          );
        });
      });

      it('should return empty if invalid contract status', () => {
        const contractsListColumnDefinition = TestBed.inject(ContractsListColumnDefinition);

        expect(contractsListColumnDefinition.status.customizeText({ value: 'unknown' })).toEqual('');
      });
    });
  });
});
