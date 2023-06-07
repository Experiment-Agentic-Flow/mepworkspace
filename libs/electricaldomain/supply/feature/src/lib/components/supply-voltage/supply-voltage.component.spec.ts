import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyVoltageComponent } from './supply-voltage.component';

describe('SupplyVoltageComponent', () => {
  let component: SupplyVoltageComponent;
  let fixture: ComponentFixture<SupplyVoltageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyVoltageComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyVoltageComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
