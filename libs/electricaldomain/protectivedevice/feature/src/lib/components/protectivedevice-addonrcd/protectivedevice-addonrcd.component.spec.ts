import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';

import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceAddonrcdComponent } from './protectivedevice-addonrcd.component';

jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceAddonrcdComponent', () => {
  let component: ProtectivedeviceAddonrcdComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProtectivedeviceAddonrcdComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: ProtectivedeviceFacade,
          useValue: {
            deviceCombinationEntity$: of(null), // Mock observable
            isApplyingSignal: of(false), // Mock signal
            isApplyEnabledSignal: of(true), // Mock signal
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ projectId: 'testProject', ownerId: 'testOwner', locationId: 'testLocation' }),
            snapshot: {
              paramMap: new Map([
                ['projectId', 'testProject'],
                ['ownerId', 'testOwner'],
                ['locationId', 'testLocation'],
                ['lang', 'en'],
              ]),
              queryParamMap: {
                get: jest.fn((key: string) => {
                  if (key === 'lang') {
                    return 'en'; // Mock language parameter
                  }
                  return null;
                }),
              },
            },
          },
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.runInInjectionContext(() => {
      const fixture = TestBed.createComponent(ProtectivedeviceAddonrcdComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true for ocpdHasRcd when deviceCombinationEntity has RCD', () => {
    component.deviceCombinationEntity = {
      options: {
        ocpd: {
          hasRcd: true,
        },
      },
    } as any; // Mocked entity
    expect(component.ocpdHasRcd()).toBe(true);
  });

  it('should return false for ocpdHasRcd when deviceCombinationEntity does not have RCD', () => {
    component.deviceCombinationEntity = {
      options: {
        ocpd: {
          hasRcd: false,
        },
      },
    } as any; // Mocked entity
    expect(component.ocpdHasRcd()).toBe(false);
  });

  it('should return false for ocpdHasRcd when deviceCombinationEntity is undefined', () => {
    component.deviceCombinationEntity = undefined;
    expect(component.ocpdHasRcd()).toBe(false);
  });
});
