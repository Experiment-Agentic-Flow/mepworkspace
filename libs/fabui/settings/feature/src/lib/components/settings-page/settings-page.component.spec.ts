import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsFacade } from '@hcworkspace/fabui/shared/settings/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, of } from 'rxjs';

import { SettingsPageComponent } from './settings-page.component';

describe('SettingsPageComponent', () => {
  let fixture: ComponentFixture<SettingsPageComponent>;
  let component: SettingsPageComponent;

  beforeEach(async () => {
    TestBed.overrideComponent(SettingsPageComponent, {
      set: {
        providers: [
          {
            provide: TRANSLOCO_SCOPE,
            useValue: {
              scope: 'settings',
              loader: {
                en: () =>
                  Promise.resolve({
                    page: { title: 'Settings' },
                    shopSetup: { groupTitle: 'Shop Setup' },
                    shopStructure: { title: 'Shop Structure' },
                  }),
              },
            },
            multi: true,
          },
        ],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        SettingsPageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        {
          provide: SettingsFacade,
          useValue: {
            workshops$: of([
              { id: '1', name: 'Fabrication Bay A' },
              { id: '2', name: 'Fabrication Bay B' },
              { id: '3', name: 'Assembly Floor' },
            ]),
            createWorkshopSuccess$: EMPTY,
            createWorkshopFailure$: EMPTY,
            patchWorkshopNameSuccess$: EMPTY,
            patchWorkshopNameFailure$: EMPTY,
            deleteWorkshopSuccess$: EMPTY,
            deleteWorkshopFailure$: EMPTY,
            getWorkshops: jest.fn(),
          },
        },
        { provide: MepToastService, useValue: { success: jest.fn(), error: jest.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should use shopStructure as the default active tab when initialized', () => {
    expect(component.activeTab()).toBe('shopStructure');
  });

  it('should update active tab when selectTab is called', () => {
    component.selectTab('shopStructure');

    expect(component.activeTab()).toBe('shopStructure');
  });

  it('should return only tabs for the requested group when tabsFor is called', () => {
    const result = component.tabsFor('shopSetup');

    expect(result).toEqual([{ id: 'shopStructure', groupId: 'shopSetup', labelKey: 'settings.shopStructure.title' }]);
  });
});
