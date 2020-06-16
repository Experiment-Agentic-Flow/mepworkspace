import { async, TestBed } from '@angular/core/testing';
import { ContractManagementContactsFeatureModule } from './contract-management-contacts-feature.module';

describe('ContractManagementContactsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ContractManagementContactsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ContractManagementContactsFeatureModule).toBeDefined();
  });
});
