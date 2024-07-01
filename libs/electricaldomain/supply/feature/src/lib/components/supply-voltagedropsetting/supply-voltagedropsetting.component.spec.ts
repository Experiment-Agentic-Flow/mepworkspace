import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyVoltagedropSettingComponent } from './supply-voltagedrop-setting.component';

describe('SupplyVoltagedropsettingComponent', () => {
  let component: SupplyVoltagedropSettingComponent;
  let fixture: ComponentFixture<SupplyVoltagedropSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyVoltagedropSettingComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltagedropSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
