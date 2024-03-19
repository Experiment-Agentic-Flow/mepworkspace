import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedSpacingComponent } from './cable-grouped-spacing.component';

describe('CableGroupedSpacingComponent', () => {
  let component: CableGroupedSpacingComponent;
  let fixture: ComponentFixture<CableGroupedSpacingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableGroupedSpacingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedSpacingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
