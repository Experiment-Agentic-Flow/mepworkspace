import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade, TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TakeoffPricingComponent } from './takeoff-pricing.component';

describe('TakeoffPricingComponent', () => {
  beforeEach(waitForAsync(() => {
    const takeoffPricingFacade = MockService(TakeoffPricingFacade,{
      takeoffPricing$: EMPTY
    });
    const translocoService = MockService(TranslocoService)

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule, 
        TranslocoLocaleModule.forRoot(),
        FormsModule, 
        ReactiveFormsModule
      ],
      declarations: [
        TakeoffPricingComponent,
        MockComponent(MEPGridComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPricingComponent);
    const component = fixture.componentInstance;
   
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  
});
