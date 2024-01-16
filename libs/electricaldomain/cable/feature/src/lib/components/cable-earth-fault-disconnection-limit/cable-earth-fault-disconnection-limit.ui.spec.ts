import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableEarthFaultDisconnectionLimitUiComponent } from './cable-earth-fault-disconnection-limit.ui';

describe('CableEarthFaultDisconnectionLimitUiComponent', () => {
  let component: CableEarthFaultDisconnectionLimitUiComponent;
  let fixture: ComponentFixture<CableEarthFaultDisconnectionLimitUiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableEarthFaultDisconnectionLimitUiComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableEarthFaultDisconnectionLimitUiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
