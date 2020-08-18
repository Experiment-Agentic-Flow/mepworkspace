import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersTopazDataAccessModule } from './shared-content-providers-topaz-data-access.module';

describe('SharedContentProvidersTopazDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersTopazDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersTopazDataAccessModule).toBeDefined();
  });
});
