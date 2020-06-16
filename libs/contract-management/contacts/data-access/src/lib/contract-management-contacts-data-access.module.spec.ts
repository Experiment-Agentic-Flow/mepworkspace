import { async, TestBed } from '@angular/core/testing';
import { ContractManagementContactsDataAccessModule } from './contract-management-contacts-data-access.module';

describe('ContractManagementContactsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ContractManagementContactsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ContractManagementContactsDataAccessModule).toBeDefined();
  });
});
