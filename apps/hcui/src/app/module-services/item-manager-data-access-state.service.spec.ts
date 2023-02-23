import { TestBed } from '@angular/core/testing';
import { ItemManagerDataAccessStateService } from './item-manager-data-access-state.service';
import { LuckinsSearchService } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MockService } from 'ng-mocks';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';

describe('ItemManagerDataAccessStateService', () => {
  const luckinsServiceStub = {
    getItemDetails(itemId) {},
  };

  const appSettingsFacadeStub = MockService(ApplicationSettingsFacade);
  const licenseFacadeStub = MockService(LicenseFacade);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ItemManagerDataAccessStateService,
        { provide: LuckinsSearchService, useFactory: () => luckinsServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  describe('getLuckinsItemDetails', () => {
    it(`should call getItemDetails on the luckins search service`, () => {
      const subject = TestBed.inject(ItemManagerDataAccessStateService);
      const luckinsStub = TestBed.inject(LuckinsSearchService);
      const luckinsSpy = spyOn(luckinsStub, 'getItemDetails');

      subject.getLuckinsItemDetails('test');

      expect(luckinsSpy).toHaveBeenCalledWith('test');
    });
  });

  it(`should provide the region associated with the company`, () => {
    const appSettings = TestBed.inject(ApplicationSettingsFacade);
    appSettings.region$ = of('US');

    const subject = TestBed.inject(ItemManagerDataAccessStateService);

    let result;
    subject.region$.subscribe((region) => (result = region));

    expect(result).toEqual('US');
  });

  it(`should provide the disocvery drill down flag`, () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTopazDiscovery$ = of(true);

    const subject = TestBed.inject(ItemManagerDataAccessStateService);

    let result;
    subject.isTopazDiscoveryEnabled$.subscribe((isEnabled) => (result = isEnabled));

    expect(result).toBeTrue();
  });
});
