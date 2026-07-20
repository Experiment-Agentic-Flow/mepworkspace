import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection, signal } from '@angular/core';
import {
  CableFacade,
  GenericCpcConductor,
  GenericCpcConductorOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { CableArmouredCpcComponent } from './cable-armoured-cpc.component';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableArmouredCpcComponent', () => {
  let component: CableArmouredCpcComponent;
  let fixture: ComponentFixture<CableArmouredCpcComponent>;
  let armCpc: GenericCpcConductor = { isUsed: true };
  let armCpcOpts: GenericCpcConductorOptions = { isUsed: { available: true, notAvailableReason: '' } };
  let cableFacade: Partial<CableFacade> = {
    armouredCpc$: of(armCpc),
    armouredCpcOpts$: of(armCpcOpts),
    inputEnabledSignal: signal(true),
    updateArmouredCpc: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
  };
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(() => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    TestBed.configureTestingModule({
      imports: [
        CableArmouredCpcComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection(),
      ],
    });
    fixture = TestBed.createComponent(CableArmouredCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('updateArmouredCpc', () => {
    it('should send Gainsight event and update facade when updateArmouredCpc is called', () => {
      component.updateArmouredCpc(armCpc, true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsArmouredSelected: true,
      });
      expect(cableFacade.updateArmouredCpc).toHaveBeenCalledWith(armCpc);
    });
  });
});
