import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';

import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceAddonafddComponent } from './protectivedevice-addonafdd.component';

jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceAddonrcdComponent', () => {
  let component: ProtectivedeviceAddonafddComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProtectivedeviceAddonafddComponent,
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
      const fixture = TestBed.createComponent(ProtectivedeviceAddonafddComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true for ocpdHasAfdd when deviceCombinationEntity has AFDD', () => {
    component.deviceCombinationEntity = {
      options: {
        ocpd: {
          hasAfdd: true,
        },
      },
    } as any; // Mocked entity
    expect(component.ocpdHasAfdd()).toBe(true);
  });

  it('should return false for ocpdHasAfdd when deviceCombinationEntity does not have AFDD', () => {
    component.deviceCombinationEntity = {
      options: {
        ocpd: {
          hasAfdd: false,
        },
      },
    } as any; // Mocked entity
    expect(component.ocpdHasAfdd()).toBe(false);
  });

  it('should return false for ocpdHasAfdd when deviceCombinationEntity is undefined', () => {
    component.deviceCombinationEntity = undefined;
    expect(component.ocpdHasAfdd()).toBe(false);
  });
});
