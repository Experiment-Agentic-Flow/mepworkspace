import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EarthFaultDisconnectionLimitComponent } from './earth-fault-disconnection-limit.component';

describe('EarthFaultDisconnectionLimitComponent', () => {
  let component: EarthFaultDisconnectionLimitComponent;
  let fixture: ComponentFixture<EarthFaultDisconnectionLimitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EarthFaultDisconnectionLimitComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EarthFaultDisconnectionLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
