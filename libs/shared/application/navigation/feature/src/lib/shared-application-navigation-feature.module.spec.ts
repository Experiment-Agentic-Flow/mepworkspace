import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedApplicationNavigationFeatureModule } from "@hcworkspace/shared/application/navigation/feature";

describe('SharedApplicationNavigationFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedApplicationNavigationFeatureModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedApplicationNavigationFeatureModule).toBeDefined();
  });
});
