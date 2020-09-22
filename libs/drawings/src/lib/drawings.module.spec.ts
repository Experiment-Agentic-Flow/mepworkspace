import { async, TestBed } from '@angular/core/testing';
import { DrawingsModule } from './drawings.module';
import { DrawingsConfig } from './config/drawings.config';

describe('DrawingsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [{provide: DrawingsConfig, useValue: {}}],
      imports: [DrawingsModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(DrawingsModule).toBeDefined();
  });
});
