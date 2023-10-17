import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiEstimatesDataAccessModule } from './hcui-estimates-data-access.module';

describe('HcuiEstimatesDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiEstimatesDataAccessModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const coyJobSagaHubConfig = {
      url: 'test_url',
      hubName: 'duplicateEstimateTest',
    };
    
    expect(HcuiEstimatesDataAccessModule).toBeDefined();
    expect(HcuiEstimatesDataAccessModule.forRoot({coyJobSagaHubConfig: coyJobSagaHubConfig, copyJobOrchestratorURI: "copyJobOrchestratorUri" })).toBeDefined();
  });
});
