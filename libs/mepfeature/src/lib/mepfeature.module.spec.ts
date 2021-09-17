import { waitForAsync, TestBed } from '@angular/core/testing';
import { MepfeatureModule } from './mepfeature.module';

describe('MepfeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [MepfeatureModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(MepfeatureModule).toBeDefined();
  });
});
