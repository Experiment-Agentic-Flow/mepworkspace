import { TestBed, waitForAsync } from '@angular/core/testing';
import { ElectricaldomainLoadModelModule } from './electricaldomain-load-model.module';

describe('ElectricaldomainLoadModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainLoadModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ElectricaldomainLoadModelModule).toBeDefined();
  });
});
