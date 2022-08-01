import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedMepAuthenticateDataAccessModule } from './shared-mep-authenticate-data-access.module';

describe('SharedMepAuthenticateDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedMepAuthenticateDataAccessModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedMepAuthenticateDataAccessModule).toBeDefined();
  });
});
