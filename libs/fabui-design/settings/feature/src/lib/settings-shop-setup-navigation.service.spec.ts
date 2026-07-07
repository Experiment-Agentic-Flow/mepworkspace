import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SettingsShopSetupNavigationService } from './settings-shop-setup-navigation.service';

describe('SettingsShopSetupNavigationService', () => {
  let service: SettingsShopSetupNavigationService;
  const visibility = {
    settingsShopSetup: signal(true),
    settingsShopStructure: signal(true),
    settingsRoutingRules: signal(true),
    settingsWorkflows: signal(true),
  };
  const toastInfo = jest.fn();

  beforeEach(() => {
    visibility.settingsShopSetup.set(true);
    visibility.settingsShopStructure.set(true);
    visibility.settingsRoutingRules.set(true);
    visibility.settingsWorkflows.set(true);
    toastInfo.mockClear();

    TestBed.configureTestingModule({
      providers: [
        SettingsShopSetupNavigationService,
        {
          provide: FeatureVisibilityService,
          useValue: {
            isVisible: (key: keyof typeof visibility) => visibility[key],
          },
        },
        {
          provide: MepToastService,
          useValue: { info: toastInfo },
        },
      ],
    });

    service = TestBed.inject(SettingsShopSetupNavigationService);
  });

  it('stores and consumes a matching navigation request', () => {
    const request = {
      section: 'workflows' as const,
      workAreaId: 'wa-1',
      scrollToCheckpointPool: true,
    };

    expect(service.navigate(request)).toBe(true);
    expect(service.pending()).toEqual(request);
    expect(service.consumeForSection('workflows')).toEqual(request);
    expect(service.pending()).toBeNull();
  });

  it('does not consume a request for a different section', () => {
    service.navigate({ section: 'workflows', workAreaId: 'wa-1' });

    expect(service.consumeForSection('shop-structure')).toBeNull();
    expect(service.pending()?.section).toBe('workflows');
  });

  it('blocks navigation when the target section is hidden', () => {
    visibility.settingsWorkflows.set(false);

    expect(service.canNavigateTo('workflows')).toBe(false);
    expect(service.navigate({ section: 'workflows' })).toBe(false);
    expect(service.pending()).toBeNull();
    expect(toastInfo).toHaveBeenCalled();
  });

  it('blocks navigation when shop setup is hidden', () => {
    visibility.settingsShopSetup.set(false);

    expect(service.canNavigateTo('shop-structure')).toBe(false);
    expect(service.navigate({ section: 'shop-structure' })).toBe(false);
  });
});
