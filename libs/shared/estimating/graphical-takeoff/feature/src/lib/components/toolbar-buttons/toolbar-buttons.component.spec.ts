import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SvgIconComponent } from 'angular-svg-icon';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { KeyboardShortcutsComponent } from '../keyboard-shortcuts/keyboard-shortcuts.component';
import { ToolbarButtonData, ToolbarButtonsComponent } from './toolbar-buttons.component';

describe('ToolbarButtonsComponent', () => {
  let component: ToolbarButtonsComponent;
  let fixture: ComponentFixture<ToolbarButtonsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [
        ToolbarButtonsComponent,
        MockComponent(SvgIconComponent),
        MockComponent(KeyboardShortcutsComponent),
      ],
    }).compileComponents();
  });

  function createComponent(
    dataSource: ToolbarButtonData[],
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
});
