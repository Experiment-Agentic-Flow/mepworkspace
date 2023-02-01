import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContactsFeatureModule } from './shared-contacts-feature.module';

describe('SharedContactsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedContactsFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedContactsFeatureModule).toBeDefined();
  });
});
