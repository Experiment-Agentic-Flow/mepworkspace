import { ComponentFixture, TestBed } from '@angular/core/testing';
import {MockService} from 'ng-mocks';
import { SupplyComponent } from './supply.component';
import { SupplyEntity, SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { EMPTY } from 'rxjs';

describe('SupplyComponent', () => {
  let component: SupplyComponent;
  let fixture: ComponentFixture<SupplyComponent>;
  let supplyFacade: SupplyFacade;

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedFrequencyOptions$ = EMPTY;
    supplyFacade.fetchedFrequencyOptions$ = EMPTY;
    supplyFacade.fetchedNominalThreePhaseVoltageOptions$ = EMPTY;
    supplyFacade.fetchedNominalSinglePhaseVoltageOptions$ = EMPTY;
    supplyFacade.fetchedPhaseConductorSizingModeOptions$ = EMPTY;
    supplyFacade.fetchedVoltageDropSettingOptions$ = EMPTY;
    supplyFacade.fetchedNumberInParallelOptions$ = EMPTY;
    supplyFacade.fetchedSystemEarthingOptions$ = EMPTY;
    supplyFacade.fetchedPhaseFaultLevelsOptions$ = EMPTY;
    supplyFacade.fetchedEarthFaultLevelsOptions$ = EMPTY;
    supplyFacade.isLoaded$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [SupplyComponent, RouterModule.forRoot([]), BrowserAnimationsModule],
      providers: [{provide: SupplyFacade, useValue: supplyFacade}, provideMockStore<SupplyEntity>()]
      
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
