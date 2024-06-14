import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from './trimble-content-explorer-search-config.factory';
import { ComponentSearchConfigFactory, TopazComponentSearchConfig } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { MockService } from 'ng-mocks';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';


describe('TrimbleContentExplorerSearchConfigFactory', () => {
  let licenseFacade;

  beforeEach(() => {
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    licenseFacade = {
      isUkLicenseFlag$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerSearchConfigFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK config when UK license is used', () => {
    const componentConfig = { providerKey: 'TopazComponent' } as TopazComponentSearchConfig;
    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor)
      .and.returnValue(of(componentConfig));

    licenseFacade.isUkLicenseFlag$ = of(true);

    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);

    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(1);
    expect(actualConfigs).toEqual([componentConfig]);
  });

  it('should return the NA config when UK license is not used', () => {
    const componentConfig = { providerKey: 'TopazComponent' } as TopazComponentSearchConfig;
    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor)
      .and.returnValue(of(componentConfig));

    licenseFacade.isUkLicenseFlag$ = of(false);

    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);

    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(1);
    expect(actualConfigs).toEqual([componentConfig]);
  });
});
