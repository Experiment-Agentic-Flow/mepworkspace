import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { of } from 'rxjs';
import { ItemLibraryFeatureStateService } from './item-library-feature-state.service';
import { MockService } from 'ng-mocks';

describe('ItemLibraryFeatureStateService', () => {
  beforeEach(() => {
    const applicationSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      applicationSettings$: of({ region: 'NA' as Region } as ApplicationSettings),
    });

    TestBed.configureTestingModule({
      providers: [
        ItemLibraryFeatureStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibraryFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(ItemLibraryFeatureStateService);
      const emits = [];
      subject.region$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('NA' as Region);
    });
  });
});
