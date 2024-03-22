import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedDeratingComponent } from './cable-grouped-derating.component';

describe('CableGroupedDeratingComponent', () => {
  let component: CableGroupedDeratingComponent;
  let fixture: ComponentFixture<CableGroupedDeratingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableGroupedDeratingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedDeratingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
