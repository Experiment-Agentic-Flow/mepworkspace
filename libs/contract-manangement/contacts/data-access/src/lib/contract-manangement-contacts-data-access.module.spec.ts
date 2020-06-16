import { async, TestBed } from '@angular/core/testing';
import { ContractManangementContactsDataAccessModule } from './contract-manangement-contacts-data-access.module';

describe('ContractManangementContactsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ContractManangementContactsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ContractManangementContactsDataAccessModule).toBeDefined();
  });
});
