import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableDepthOfLayUi } from './cable-depth-of-lay.ui';

describe('CableDepthOfLayUi', () => {
  let component: CableDepthOfLayUi;
  let fixture: ComponentFixture<CableDepthOfLayUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableDepthOfLayUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableDepthOfLayUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
