import { async, TestBed } from '@angular/core/testing';
import { ContactsFeatureModule } from './contacts-feature.module';

describe('ContactsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ContactsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ContactsFeatureModule).toBeDefined();
  });
});
