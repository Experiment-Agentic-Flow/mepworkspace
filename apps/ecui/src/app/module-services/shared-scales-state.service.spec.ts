import { TestBed } from '@angular/core/testing';
import { SharedScalesStateService } from './shared-scales-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { of } from 'rxjs';

describe('SharedScalesStateService', () => {
  const appSettingsFacadeStub = {
    get applicationSettings$() {
      return of(<any>{ region: null });
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedScalesStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
      ],
    });
  });

  it('should get region from applicationSettings$', () => {
    const result = [];
    const subject = TestBed.inject(SharedScalesStateService);
    subject.region$ = of('US');

    subject.region$.subscribe((res) => result.push(res));
    expect(result[0]).toEqual('US');
  });
});
