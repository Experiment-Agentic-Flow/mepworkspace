import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyOverviewComponent } from './supply-overview.component';

describe('SupplyOverviewComponent', () => {
  let component: SupplyOverviewComponent;
  let fixture: ComponentFixture<SupplyOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyOverviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
