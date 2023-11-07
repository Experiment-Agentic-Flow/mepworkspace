import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableOverviewComponent } from './cable-overview.component';

describe('CableOverviewComponent', () => {
  let component: CableOverviewComponent;
  let fixture: ComponentFixture<CableOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableOverviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
