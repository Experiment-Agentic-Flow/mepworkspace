import { async, TestBed } from '@angular/core/testing';
import { DrawingsDataAccessConfig } from './config/drawings-data-access.config';
import { SharedDrawingsDataAccessModule } from './shared-drawings-data-access.module';

describe('SharedDrawingsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedDrawingsDataAccessModule.forRoot(<any>{})],
      providers: [DrawingsDataAccessConfig]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedDrawingsDataAccessModule).toBeDefined();
  });
});
