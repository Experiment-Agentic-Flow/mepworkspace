import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupingComponent } from './cable-grouping.component';
import { CableEntity, CableFacade, ParallelCablesSettings, ParallelCablesSettingsOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { CableArrangementUi } from '../cable-arrangement/cable-arrangement.ui';
import { CableGroupedCablesComponent } from '../cable-grouped-cables/cable-grouped-cables.component';
import { CableGroupedDeratingComponent } from '../cable-grouped-derating/cable-grouped-derating.component';
import { CableGroupedSpacingComponent } from '../cable-grouped-spacing/cable-grouped-spacing.component';
import { CableParallelCablesUi } from '../cable-parallel-cables/cable-parallel-cables.ui';
import { CableSupportUi } from '../cable-support/cable-support.ui';
import { provideMockStore } from '@ngrx/store/testing';

xdescribe('CableGroupingComponent', () => {
  let component: CableGroupingComponent;
  let fixture: ComponentFixture<CableGroupingComponent>;
  let paraCbl: ParallelCablesSettings = {
    noInParallel: 0,
    isSpacedMoreThanTwo: false
  }

  let paraCblOpts : ParallelCablesSettingsOptions = {
    noInParallel: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      additionalInfo: null
    },
    isSpacedMoreThanTwo: {
      available: false,
      notAvailableReason: ''
    }
  }
  let cableFacade: Partial<CableFacade> = {
    parallelCables$: of({ noInParallel: 0, isSpacedMoreThanTwo: true }),
    fetchedParallelCablesSettingsOptions$: of(paraCblOpts)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableGroupingComponent,
        TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{ provide: CableFacade, useValue: cableFacade }]
      
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
