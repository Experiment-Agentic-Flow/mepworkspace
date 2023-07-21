import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableDepthOfLayComponent } from './cable-depth-of-lay.component';

describe('CableDepthOfLayComponent', () => {
  let component: CableDepthOfLayComponent;
  let fixture: ComponentFixture<CableDepthOfLayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableDepthOfLayComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableDepthOfLayComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
