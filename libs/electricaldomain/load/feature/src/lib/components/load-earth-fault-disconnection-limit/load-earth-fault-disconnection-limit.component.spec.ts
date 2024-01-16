import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadEarthFaultDisconnectionLimitComponent } from './load-earth-fault-disconnection-limit.component';

describe('LoadEarthFaultDisconnectionLimitComponent', () => {
  let component: LoadEarthFaultDisconnectionLimitComponent;
  let fixture: ComponentFixture<LoadEarthFaultDisconnectionLimitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadEarthFaultDisconnectionLimitComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadEarthFaultDisconnectionLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
