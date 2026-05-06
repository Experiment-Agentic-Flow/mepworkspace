import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SharedScalesStateService } from './shared-scales-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SharedScalesStateService', () => {
  const appSettingsFacadeStub = {
    get applicationSettings$() {
      return of({ region: null });
    },
  };

  const mepAuthenticateFacadeStub = {
    userId$: of('user-id'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedScalesStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });
  });

  describe('region$', () => {
    it('should provide US by default', (done) => {
      const subject = TestBed.inject(SharedScalesStateService);
      subject.region$.subscribe(result => {
        expect(result).toBe('US');
        done();
      });
    });
  });

  describe('userId$', () => {
    it('should get user Id from MepAuthenticateFacade', () => {
      const result = [];
      const subject = TestBed.inject(SharedScalesStateService);

      subject.userId$.subscribe((res) => result.push(res));
      expect(result[0]).toEqual('user-id');
    });
  });
});
