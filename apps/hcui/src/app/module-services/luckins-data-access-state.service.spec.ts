import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LuckinsDataAccessStateService } from './luckins-data-access-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';

describe('LuckinsDataAccessStateService', () => {
  const itemManagerFacade = {
    selectedFavorite$: of(undefined),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LuckinsDataAccessStateService,
        { provide: EstimatesFacade, useValue: {} },
        { provide: ApplicationSettingsFacade, useValue: {} },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
      ],
    });
  });

  it('should be created', () => {
    const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.applicationSettings$ = of(<any>{
      regionSettings: { luckinsIdentifier: 'uk-luckins-identifier' },
    });
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimatesFacadeStub.selectedEstimate$ = of(<any>{});

    const subject = TestBed.inject(LuckinsDataAccessStateService);
    expect(subject).toBeDefined();
  });

  describe('customerIdentifier', () => {
    describe('Luckins UK', () => {
      it('should generate a customerIdentifier that is for the UK Catalog', () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          regionSettings: { luckinsIdentifier: 'uk-luckins-identifier' },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(<any>{});

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier uk-luckins-identifier`]);
      });
    });

    describe('Luckins IGH', () => {
      it('should generate a customerIdentifier for the Swiss French catalog when the estimate language is French Swiss and language specific identifiers are available', () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          region: 'CH',
          regionSettings: {
            FRCH: { luckinsIdentifier: 'fr-luckins-identifier' },
            DECH: { luckinsIdentifier: 'de-luckins-identifier' },
            otherSetting: {},
          },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(<any>{ contentLanguage: 'fr-CH' });

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier fr-luckins-identifier`]);
      });

      it('should generate a customerIdentifier for the Swiss German catalog when the estimate language is German Swiss and language specific identifiers are available', () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          region: 'CH',
          regionSettings: {
            FRCH: { luckinsIdentifier: 'fr-luckins-identifier' },
            DECH: { luckinsIdentifier: 'de-luckins-identifier' },
            otherSetting: {},
          },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(<any>{ contentLanguage: 'de-CH' });

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier de-luckins-identifier`]);
      });

      it(`should generate a customerIdentifier for the Swiss French catalog when the estimate is null and the
        selected favorite language is French Swiss and language specific identifiers are available`, () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          region: 'CH',
          regionSettings: {
            FRCH: { luckinsIdentifier: 'fr-luckins-identifier' },
            DECH: { luckinsIdentifier: 'de-luckins-identifier' },
            otherSetting: {},
          },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(null);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade) as ItemManagerFacade;
        itemManagerFacade.selectedFavorite$ = of(<any>{ language: 'fr-CH' });

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier fr-luckins-identifier`]);
      });

      it(`should generate a customerIdentifier for the Swiss German catalog when the estimate is null and the
      selected favorite language is German Swiss and language specific identifiers are available`, () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          region: 'CH',
          regionSettings: {
            FRCH: { luckinsIdentifier: 'fr-luckins-identifier' },
            DECH: { luckinsIdentifier: 'de-luckins-identifier' },
            otherSetting: {},
          },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(null);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade) as ItemManagerFacade;
        itemManagerFacade.selectedFavorite$ = of(<any>{ language: 'de-CH' });

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier de-luckins-identifier`]);
      });

      it(`should generate a customerIdentifier for the Swiss German catalog when the estimate is null and the
      selected favorite is null and language specific identifiers are available`, () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          region: 'CH',
          regionSettings: {
            FRCH: { luckinsIdentifier: 'fr-luckins-identifier' },
            DECH: { luckinsIdentifier: 'de-luckins-identifier' },
            otherSetting: {},
          },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(null);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade) as ItemManagerFacade;
        itemManagerFacade.selectedFavorite$ = of(null);

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier de-luckins-identifier`]);
      });

      it('should generate a customerIdentifier that is for the Swiss legacy catalog when there are no language specific identifiers available', () => {
        const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
        appSettingsFacadeStub.applicationSettings$ = of(<any>{
          region: 'CH',
          regionSettings: { luckinsIdentifier: 'luckins-identifier' },
        });
        const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
        estimatesFacadeStub.selectedEstimate$ = of(<any>{ contentLanguage: '' });

        const subject = TestBed.inject(LuckinsDataAccessStateService);

        const customerIdentifier = [];
        subject.customerIdentifier$.subscribe((result) => customerIdentifier.push(result));

        expect(customerIdentifier).toEqual([`CustomerIdentifier luckins-identifier`]);
      });
    });
  });
});
