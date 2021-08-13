import { TestBed } from '@angular/core/testing';
import { SharedScalesStateService } from './shared-scales-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { of } from 'rxjs';

describe('SharedScalesStateService', () => {

  const appSettingsFacadeStub = {
    get companySettings$() {
      return of(<any>{ region: null });
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedScalesStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
      ]
    });
  });

  it('should get region from companySettings$', () => {
    const result = [];
    const subject = TestBed.inject(SharedScalesStateService);
    subject.companySettings$ = of(<any>{ region: 'US' });

    subject.companySettings$.subscribe((res) => result.push(res));
    expect(result[0]).toEqual({ region: 'US' });
  });

});
