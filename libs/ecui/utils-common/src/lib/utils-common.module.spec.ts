import { TestBed } from '@angular/core/testing';
import { UtilsCommonModule } from './utils-common.module';

describe('UtilsCommonModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [UtilsCommonModule.forRoot()]
    }).compileComponents();
  });

  it('should create', () => {
    expect(UtilsCommonModule).toBeDefined();
    UtilsCommonModule.forRoot();
  });
});
