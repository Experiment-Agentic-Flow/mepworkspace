import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyConnectionTypeComponent } from './supply-connection-type.component';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('SupplyConnectionTypeComponent', () => {
  let component: SupplyConnectionTypeComponent;
  let fixture: ComponentFixture<SupplyConnectionTypeComponent>;
  let connectionTypeOpts: SelectionOptions<ElectricalConnectionType> = {
    available: true,
    availableOptions: [],
    notAvailableReason: '',
  };
  let supplyFacade: Partial<SupplyFacade> = {
    connectionType$: of(ElectricalConnectionType.AcThreePhaseNeutral),
    connectionTypeOptions$: of(connectionTypeOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SupplyConnectionTypeComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: SupplyFacade, useValue: supplyFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
