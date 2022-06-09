import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedLegacyIpaddressModule } from './ipaddress.module';

describe('SharedLegacyIpaddressModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedLegacyIpaddressModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedLegacyIpaddressModule).toBeDefined();
  });
});
