import { async, TestBed } from '@angular/core/testing';
import { AuthenticateModule } from './authenticate.module';

describe('AuthenticateModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [AuthenticateModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(AuthenticateModule).toBeDefined();
  });
});
