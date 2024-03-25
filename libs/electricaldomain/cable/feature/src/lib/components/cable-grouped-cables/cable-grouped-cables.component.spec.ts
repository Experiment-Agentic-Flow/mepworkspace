import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedCablesComponent } from './cable-grouped-cables.component';

describe('CableGroupedCablesComponent', () => {
  let component: CableGroupedCablesComponent;
  let fixture: ComponentFixture<CableGroupedCablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableGroupedCablesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedCablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
