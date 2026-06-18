import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolbarButtonData, ToolbarButtonDataGroup } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SvgIconComponent } from 'angular-svg-icon';
import { DxPopupModule, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { KeyboardShortcutsComponent } from '../keyboard-shortcuts/keyboard-shortcuts.component';
import { ToolbarButtonsComponent } from './toolbar-buttons.component';

describe('ToolbarButtonsComponent', () => {
  let component: ToolbarButtonsComponent;
  let fixture: ComponentFixture<ToolbarButtonsComponent>;
  let mockUserSettingsApi: jest.Mocked<UserSettingsApi>;

  beforeEach(async () => {
    mockUserSettingsApi = {
      userSettings: jest.fn().mockReturnValue({}),
      updateUserSettings: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [MockModule(DxPopupModule), IconButtonComponent],
      declarations: [
        ToolbarButtonsComponent,
        MockComponent(DxTooltipComponent),
        MockComponent(KeyboardShortcutsComponent),
        MockComponent(SvgIconComponent),
      ],
      providers: [{ provide: UserSettingsApi, useValue: mockUserSettingsApi }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  function createComponent(
    dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[],
    tooltipPosition?: 'right' | 'left' | 'bottom'
  ): ToolbarButtonsComponent {
    fixture = TestBed.createComponent(ToolbarButtonsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('dataSource', dataSource);
    if (tooltipPosition) {
      fixture.componentRef.setInput('tooltipPosition', tooltipPosition);
    }
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent([])).toBeTruthy();
  });

  it('should set dataSources for keyboard shortcuts ', () => {
    const callback = jest.fn();
    const combo$ = of('ctrl+c');
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test',
        dataProductId: 'product',
        keyboardShortcut: {
          combo$,
          description: 'description',
        },
      },
    ];
    createComponent(dataSource);

    expect(component.keyboardShortcutDataSource()).toEqual([
      {
        combo$,
        description: 'description',
        callback,
        allowIn: undefined,
      },
    ]);
  });

  it('should forward allowIn from keyboardShortcut to keyboardShortcutDataSource', () => {
    const callback = jest.fn();
    const combo$ = of('ctrl+f');
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test',
        dataProductId: 'product',
        keyboardShortcut: {
          combo$,
          description: 'search text',
          allowIn: ['INPUT'],
        },
      },
    ];
    createComponent(dataSource);

    expect(component.keyboardShortcutDataSource()).toEqual([
      {
        combo$,
        description: 'search text',
        callback,
        allowIn: ['INPUT'],
      },
    ]);
  });

  it('should filter and map keyboard shortcuts correctly', () => {
    const callback = jest.fn();
    const combo$ = of('ctrl+c');
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
        keyboardShortcut: {
          combo$,
          description: 'Shortcut A',
        },
      },
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn2',
        dataTestId: 'test2',
        dataProductId: 'product2',
        keyboardShortcut: {
          combo$,
          description: 'Shortcut B',
        },
      },
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn3',
        dataTestId: 'test3',
        dataProductId: 'product3',
      },
    ];
    createComponent(dataSource);

    expect(component.keyboardShortcutDataSource()).toEqual([
      {
        combo$,
        description: 'Shortcut A',
        callback,
      },
      {
        combo$,
        description: 'Shortcut B',
        callback,
      },
    ]);
  });

  it('should call the correct callback for keyboard shortcuts', () => {
    const callback1 = jest.fn();
    const callback2 = jest.fn();
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback1,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
        keyboardShortcut: {
          combo$: of('ctrl+a'),
          description: 'Shortcut A',
        },
      },
      {
        onClick: callback2,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn2',
        dataTestId: 'test2',
        dataProductId: 'product2',
        keyboardShortcut: {
          combo$: of('ctrl+b'),
          description: 'Shortcut B',
        },
      },
    ];
    createComponent(dataSource);

    const keyboardShortcuts = component.keyboardShortcutDataSource();
    keyboardShortcuts[0].callback();
    keyboardShortcuts[1].callback();

    expect(callback1).toHaveBeenCalled();
    expect(callback2).toHaveBeenCalled();
  });

  it('should set tooltipPosition for keyboard shortcuts', () => {
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test',
        dataProductId: 'product',
        keyboardShortcut: {
          combo$: of('ctrl+c'),
          description: 'description',
        },
      },
    ];
    createComponent(dataSource, 'left');
    expect(component.tooltipPosition()).toBe('left');
  });

  it('should set bottom as default for tooltipPosition', () => {
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test',
        dataProductId: 'product',
        keyboardShortcut: {
          combo$: of('ctrl+c'),
          description: 'description',
        },
      },
    ];
    createComponent(dataSource);
    expect(component.tooltipPosition()).toBe('bottom');
  });

  describe('ToolbarButtonDataGroup support', () => {
    it('should initialize selectedButtonIdByKey with first button when no user settings', () => {
      const dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [
        {
          key: 'group1',
          buttons: [
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn1',
              dataTestId: 'test1',
              dataProductId: 'product1',
            },
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn2',
              dataTestId: 'test2',
              dataProductId: 'product2',
            },
          ],
        },
      ];

      createComponent(dataSource);

      expect(component.selectedButtonIdByKey()['group1']).toBe('btn1');
    });

    it('should initialize selectedButtonIdByKey from user settings', () => {
      mockUserSettingsApi.userSettings.mockReturnValue({
        'toolbar-button-option_group1': 'btn2',
      });

      const dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [
        {
          key: 'group1',
          buttons: [
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn1',
              dataTestId: 'test1',
              dataProductId: 'product1',
            },
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn2',
              dataTestId: 'test2',
              dataProductId: 'product2',
            },
          ],
        },
      ];

      createComponent(dataSource);

      expect(component.selectedButtonIdByKey()['group1']).toBe('btn2');
    });

    it('should handle multiple groups', () => {
      mockUserSettingsApi.userSettings.mockReturnValue({
        'toolbar-button-option_group1': 'btn2',
        'toolbar-button-option_group2': 'btn4',
      });

      const dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [
        {
          key: 'group1',
          buttons: [
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn1',
              dataTestId: 'test1',
              dataProductId: 'product1',
            },
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn2',
              dataTestId: 'test2',
              dataProductId: 'product2',
            },
          ],
        },
        {
          key: 'group2',
          buttons: [
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn3',
              dataTestId: 'test3',
              dataProductId: 'product3',
            },
            {
              onClick: jest.fn(),
              isActive$: of(false),
              isDisabled$: of(false),
              tooltipText$: of(''),
              icon$: of({ svgSrc: '' }),
              id: 'btn4',
              dataTestId: 'test4',
              dataProductId: 'product4',
            },
          ],
        },
      ];

      createComponent(dataSource);

      expect(component.selectedButtonIdByKey()['group1']).toBe('btn2');
      expect(component.selectedButtonIdByKey()['group2']).toBe('btn4');
    });
  });

  describe('buttons computed property', () => {
    it('should map groups to selected button with options', () => {
      mockUserSettingsApi.userSettings.mockReturnValue({
        'toolbar-button-option_group1': 'btn2',
      });

      const btn1: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
      };

      const btn2: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn2',
        dataTestId: 'test2',
        dataProductId: 'product2',
      };

      const dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [
        {
          key: 'group1',
          buttons: [btn1, btn2],
        },
      ];

      createComponent(dataSource);

      const buttons = component.buttons();
      expect(buttons).toHaveLength(1);
      expect(buttons[0].key).toBe('group1');
      expect(buttons[0].value).toBe(btn2);
      expect(buttons[0].options).toEqual([btn1, btn2]);
    });

    it('should map individual buttons with empty key and options', () => {
      const btn1: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
      };

      const dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [btn1];

      createComponent(dataSource);

      const buttons = component.buttons();
      expect(buttons).toHaveLength(1);
      expect(buttons[0].key).toBe('');
      expect(buttons[0].value).toBe(btn1);
      expect(buttons[0].options).toEqual([]);
    });

    it('should handle mixed groups and individual buttons', () => {
      mockUserSettingsApi.userSettings.mockReturnValue({
        'toolbar-button-option_group1': 'btn2',
      });

      const btn1: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
      };

      const btn2: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn2',
        dataTestId: 'test2',
        dataProductId: 'product2',
      };

      const btn3: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn3',
        dataTestId: 'test3',
        dataProductId: 'product3',
      };

      const dataSource: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [
        {
          key: 'group1',
          buttons: [btn1, btn2],
        },
        btn3,
      ];

      createComponent(dataSource);

      const buttons = component.buttons();
      expect(buttons).toHaveLength(2);
      expect(buttons[0].key).toBe('group1');
      expect(buttons[0].value).toBe(btn2);
      expect(buttons[0].options).toEqual([btn1, btn2]);
      expect(buttons[1].key).toBe('');
      expect(buttons[1].value).toBe(btn3);
      expect(buttons[1].options).toEqual([]);
    });
  });

  describe('onOptionClick', () => {
    it('should call onClick callback', () => {
      const onClick = jest.fn();
      const option: ToolbarButtonData = {
        onClick,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
      };

      createComponent([option]);

      component.onOptionClick('group1', option);

      expect(onClick).toHaveBeenCalled();
    });

    it('should update selectedButtonIdByKey when different button selected', () => {
      createComponent([]);

      component.selectedButtonIdByKey.set({ group1: 'btn1' });
      fixture.detectChanges();

      const option: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn2',
        dataTestId: 'test2',
        dataProductId: 'product2',
      };

      component.onOptionClick('group1', option);

      expect(component.selectedButtonIdByKey()['group1']).toBe('btn2');
    });

    it('should call updateUserSettings when different button selected', () => {
      createComponent([]);

      component.selectedButtonIdByKey.set({ group1: 'btn1' });
      fixture.detectChanges();

      const option: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn2',
        dataTestId: 'test2',
        dataProductId: 'product2',
      };

      component.onOptionClick('group1', option);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('toolbar-button-option_group1', 'btn2');
    });

    it('should not call updateUserSettings when same button selected', () => {
      createComponent([]);

      component.selectedButtonIdByKey.set({ group1: 'btn1' });
      fixture.detectChanges();

      const option: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
      };

      mockUserSettingsApi.updateUserSettings.mockClear();
      component.onOptionClick('group1', option);

      expect(mockUserSettingsApi.updateUserSettings).not.toHaveBeenCalled();
    });

    it('should set isButtonPickerVisible to false', () => {
      createComponent([]);

      component.isButtonPickerVisible.set(true);
      fixture.detectChanges();

      const option: ToolbarButtonData = {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        id: 'btn1',
        dataTestId: 'test1',
        dataProductId: 'product1',
      };

      component.onOptionClick('group1', option);

      expect(component.isButtonPickerVisible()).toBe(false);
    });
  });

  describe('button picker visibility', () => {
    it('should set isButtonPickerVisible to true on dropdownOnClick', () => {
      createComponent([]);

      component.isButtonPickerVisible.set(false);
      component.dropdownOnClick();

      expect(component.isButtonPickerVisible()).toBe(true);
    });

    it('should set isButtonPickerVisible to false on onDropdownHiding', () => {
      createComponent([]);

      component.isButtonPickerVisible.set(true);
      component.onDropdownHiding();

      expect(component.isButtonPickerVisible()).toBe(false);
    });
  });
});
