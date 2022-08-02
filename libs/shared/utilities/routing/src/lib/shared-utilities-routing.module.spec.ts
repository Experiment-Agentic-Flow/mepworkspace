import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUtilitiesRoutingModule } from './shared-utilities-routing.module';

describe('SharedUtilitiesRoutingModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedUtilitiesRoutingModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedUtilitiesRoutingModule).toBeDefined();
  });
});
