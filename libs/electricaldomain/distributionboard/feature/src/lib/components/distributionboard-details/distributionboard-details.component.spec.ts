import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardDetailsComponent } from './distributionboard-details.component';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { ElectricalConnectionType, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('DistributionboardDetailsComponent', () => {
  let component: DistributionBoardDetailsComponent;
  let fixture: ComponentFixture<DistributionBoardDetailsComponent>;

  let connectionTypeOptions: SelectionOptions<ElectricalConnectionType> = {
    availableOptions: [
      { available: true, displayValue: "AcThreePhaseNeutral", value: ElectricalConnectionType.AcThreePhaseNeutral, notAvailableReason: "" },
      { available: true, displayValue: "AcThreePhase", value: ElectricalConnectionType.AcThreePhase, notAvailableReason: "" },
      { available: true, displayValue: "AcSinglePhaseNeutral", value: ElectricalConnectionType.AcSinglePhaseNeutral, notAvailableReason: "" }
    ],
    available: true,
    notAvailableReason: ''
  }
  
  let dbFacade : Partial<DistributionBoardFacade> = {
    connectionTypeOptions$ : of(connectionTypeOptions)
  }
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardDetailsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        }),],
      providers: [
        {provide: DistributionBoardFacade, useValue: dbFacade},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
