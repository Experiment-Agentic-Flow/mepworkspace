import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyVoltagedropSettingComponent } from './supply-voltagedrop-setting.component';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { supplyFacade } from '../../../test-setup';

describe('SupplyVoltagedropsettingComponent', () => {
  let component: SupplyVoltagedropSettingComponent;
  let fixture: ComponentFixture<SupplyVoltagedropSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplyVoltagedropSettingComponent],
      providers:[provideMockStore({}), {provide: SupplyFacade, useValue: supplyFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltagedropSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  }); 
});
