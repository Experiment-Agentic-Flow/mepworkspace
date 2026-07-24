import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSupportUi } from './cable-support.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableSupportUi', () => {
  let component: CableSupportUi;
  let fixture: ComponentFixture<CableSupportUi>;
  let opts: SelectionOptions<number> = {
    availableOptions: [
      {
        available: true,
        displayValue: '2',
        notAvailableReason: '',
        value: 2,
      },
    ],
    available: true,
    notAvailableReason: '',
  };
  let cableFacade: Partial<CableFacade> = {
    groupedNoOfSupports$: of(2),
    groupedNoOfSupportsOpts$: of(opts),
    groupedNoInGroup$: of(2),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableSupportUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableSupportUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
