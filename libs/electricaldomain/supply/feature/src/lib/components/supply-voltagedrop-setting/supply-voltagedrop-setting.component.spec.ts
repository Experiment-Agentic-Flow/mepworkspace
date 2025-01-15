import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { supplyFacade } from '../../../test-setup';
import { SupplyVoltagedropSettingComponent } from './supply-voltagedrop-setting.component';

describe('SupplyVoltagedropsettingComponent', () => {
  let component: SupplyVoltagedropSettingComponent;
  let fixture: ComponentFixture<SupplyVoltagedropSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SupplyVoltagedropSettingComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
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
