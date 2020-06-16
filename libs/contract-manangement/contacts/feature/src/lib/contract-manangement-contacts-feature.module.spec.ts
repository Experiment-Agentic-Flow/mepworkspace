import { async, TestBed } from '@angular/core/testing';
import { ContractManangementContactsFeatureModule } from './contract-manangement-contacts-feature.module';

describe('ContractManangementContactsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ContractManangementContactsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ContractManangementContactsFeatureModule).toBeDefined();
  });
});
