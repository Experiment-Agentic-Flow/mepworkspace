import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyConnectionVoltageComponent } from './supply-connection-voltage.component';

describe('SupplyConnectionVoltageComponent', () => {
  let component: SupplyConnectionVoltageComponent;
  let fixture: ComponentFixture<SupplyConnectionVoltageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyConnectionVoltageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyConnectionVoltageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
