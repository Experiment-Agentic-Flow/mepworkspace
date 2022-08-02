import { async, TestBed } from '@angular/core/testing';
import { TwineuiProjectsDataAccessModule } from './twineui-projects-data-access.module';

describe('TwineuiProjectsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiProjectsDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiProjectsDataAccessModule).toBeDefined();
  });
});
