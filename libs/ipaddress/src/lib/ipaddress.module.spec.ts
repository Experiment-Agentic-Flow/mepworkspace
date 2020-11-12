import { async, TestBed } from '@angular/core/testing';
import { IpaddressModule } from './ipaddress.module';

describe('IpaddressModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [IpaddressModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(IpaddressModule).toBeDefined();
  });
});
