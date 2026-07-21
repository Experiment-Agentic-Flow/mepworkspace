import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableArrangementUi } from './cable-arrangement.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, GroupingArrangement } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableArrangementUi', () => {
  let component: CableArrangementUi;
  let fixture: ComponentFixture<CableArrangementUi>;
  let opts: SelectionOptions<GroupingArrangement> = {
    availableOptions: [
      {
        available: true,
        displayValue: 'Horizontal Spaced',
        notAvailableReason: '',
        value: GroupingArrangement.HorizontalSpaced,
      },
    ],
    available: true,
    notAvailableReason: '',
  };
  let cableFacade: Partial<CableFacade> = {
    groupingArrangement$: of(GroupingArrangement.HorizontalSpaced),
    groupingArrangementOpts$: of(opts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableArrangementUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableArrangementUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
