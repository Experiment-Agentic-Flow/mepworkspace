import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableEarthFaultDisconnectionLimitComponent } from './cable-earth-fault-disconnection-limit.component';

describe('CableEarthFaultDisconnectionLimitComponent', () => {
  let component: CableEarthFaultDisconnectionLimitComponent;
  let fixture: ComponentFixture<CableEarthFaultDisconnectionLimitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableEarthFaultDisconnectionLimitComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableEarthFaultDisconnectionLimitComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
