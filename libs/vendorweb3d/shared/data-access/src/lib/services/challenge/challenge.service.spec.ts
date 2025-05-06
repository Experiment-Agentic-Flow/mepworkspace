import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { Vendorweb3dSharedDataAccessModule } from '../../vendorweb3d-shared-data-access.module';
import { ChallengeService } from './challenge.service';

describe('ChallengeService', () => {
  let httpTestingController: HttpTestingController;
  let challengeService: ChallengeService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [ChallengeService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    challengeService = TestBed.inject(ChallengeService);
  });

  it('should be created', () => {
    expect(challengeService).toBeTruthy();
  });

  describe('challengeURL', () => {
    it('should get challenge url', () => {
      const expectedUrl = baseUri + '/challenge';
      expect(challengeService.getChallengeUrl()).toBe(expectedUrl);
    });
  });
});
