import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ProjectsFeatureStateService} from './projects-feature-state.service';
import { of } from 'rxjs';

describe('ProjectsFeatureStateService', () => {
  const LicenseFacadeStub=  <any>{
       license$: of({
         accountId: "123456"
       }),
};

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsFeatureStateService,
        { provide: LicenseFacade,  useFactory: () => LicenseFacadeStub  },
      ],
    });
  });

  describe('accountId$', () => {
    it('should provide "the license account id"', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.accountId$.subscribe(e => emits.push(e));
      expect(emits[0]).toEqual("123456");
    });
 });
});
