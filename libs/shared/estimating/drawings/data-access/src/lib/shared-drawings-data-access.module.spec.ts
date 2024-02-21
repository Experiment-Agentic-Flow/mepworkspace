import { TestBed } from '@angular/core/testing';
import { SharedDrawingsDataAccessModule } from './shared-drawings-data-access.module';

describe('SharedDrawingsDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedDrawingsDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedDrawingsDataAccessModule).toBeDefined();
  });
});
