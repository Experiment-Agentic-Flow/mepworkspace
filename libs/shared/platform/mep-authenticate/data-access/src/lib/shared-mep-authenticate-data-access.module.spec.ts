import { TestBed } from '@angular/core/testing';
import { SharedMepAuthenticateDataAccessModule } from './shared-mep-authenticate-data-access.module';

describe('SharedMepAuthenticateDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedMepAuthenticateDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedMepAuthenticateDataAccessModule).toBeDefined();
  });
});
