import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { SharedScalesStateService } from './shared-scales-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SharedScalesStateService', () => {
  let userIdSubject: BehaviorSubject<string>;

  beforeEach(() => {
    userIdSubject = new BehaviorSubject<string>('user-id');

    TestBed.configureTestingModule({
      providers: [
        SharedScalesStateService,
        {
          provide: ApplicationSettingsFacade,
          useValue: { applicationSettings$: of({ region: null }) },
        },
        {
          provide: MepAuthenticateFacade,
          useValue: { userId$: userIdSubject.asObservable() },
        },
      ],
    });
  });

  describe('region$', () => {
    it('should emit US as the default region when subscribed', () => {
      const subject = TestBed.inject(SharedScalesStateService);
      const emitted: string[] = [];

      subject.region$.subscribe((result) => emitted.push(result));

      expect(emitted).toEqual(['US']);
    });
  });

  describe('userId$', () => {
    it('should emit userId from MepAuthenticateFacade when subscribed', () => {
      const subject = TestBed.inject(SharedScalesStateService);
      const emitted: string[] = [];

      subject.userId$.subscribe((value) => emitted.push(value));
      userIdSubject.next('updated-user');

      expect(emitted).toEqual(['user-id', 'updated-user']);
    });
  });
});
