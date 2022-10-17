import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedScalesDataAccessModule } from '..';

describe('SharedDrawingsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedScalesDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedScalesDataAccessModule).toBeDefined();
  });
});
