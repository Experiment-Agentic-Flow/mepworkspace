import { ComponentFixture, TestBed } from '@angular/core/testing';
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
      declarations: [
        ToolbarButtonsComponent,
        MockComponent(SvgIconComponent),
        MockComponent(KeyboardShortcutsComponent),
      ],
    }).compileComponents();
  });

  function createComponent(dataSource: ToolbarButtonData[]): ToolbarButtonsComponent {
    fixture = TestBed.createComponent(ToolbarButtonsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('dataSource', dataSource);
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent([])).toBeTruthy();
  });

  it('should set dataSources for keyboard shortcuts ', () => {
    const callback = jasmine.createSpy();
    const combo$ = of('ctrl+c');
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        dataTestId: 'test',
        keyboardShortcut: {
          callback,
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
        callback: jasmine.any(Function),
      },
    ]);
  });

  it('should filter and map keyboard shortcuts correctly', () => {
    const callback = jasmine.createSpy();
    const combo$ = of('ctrl+c');
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        dataTestId: 'test1',
        keyboardShortcut: {
          callback,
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
        keyboardShortcut: {
          callback,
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
      },
    ];
    createComponent(dataSource);

    expect(component.keyboardShortcutDataSource()).toEqual([
      {
        combo$,
        description: 'Shortcut A',
        callback: jasmine.any(Function),
      },
      {
        combo$,
        description: 'Shortcut B',
        callback: jasmine.any(Function),
      },
    ]);
  });

  it('should call the correct callback for keyboard shortcuts', () => {
    const callback1 = jasmine.createSpy('callback1');
    const callback2 = jasmine.createSpy('callback2');
    const dataSource: ToolbarButtonData[] = [
      {
        onClick: callback1,
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of(''),
        icon$: of({ svgSrc: '' }),
        dataTestId: 'test1',
        keyboardShortcut: {
          callback: callback1,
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
        keyboardShortcut: {
          callback: callback2,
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
});
