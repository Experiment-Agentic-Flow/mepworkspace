import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersLuckinsDataAccessModule } from './shared-content-providers-luckins-data-access.module';

describe('SharedContentProvidersXLuckinsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersLuckinsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersLuckinsDataAccessModule).toBeDefined();
  });
});
