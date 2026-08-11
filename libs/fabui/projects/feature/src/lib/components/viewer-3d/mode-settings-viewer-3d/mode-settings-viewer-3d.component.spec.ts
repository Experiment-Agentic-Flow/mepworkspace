jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-button',
    standalone: true,
    template: '<ng-content></ng-content>',
  })
  class ModusWcButton {
    @Input() color?: string;
    @Input() size?: string;
    @Input() variant?: string;
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-icon',
    standalone: true,
    template: '',
  })
  class ModusWcIcon {
    @Input() name?: string;
    @Input() size?: string;
    @Input() variant?: string;
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-dropdown-menu',
    standalone: true,
    template: '<ng-content></ng-content>',
  })
  class ModusWcDropdownMenu {
    @Input() customClass?: string;
    @Input() buttonColor?: string;
    @Input() buttonShape?: string;
    @Input() buttonSize?: string;
    @Input() buttonVariant?: string;
    @Input() menuBordered = false;
    @Input() menuOffset?: number;
    @Input() menuPlacement?: string;
    @Input() menuSize?: string;
    @Input() menuVisible = false;
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-button-group',
    standalone: true,
    template: '<ng-content></ng-content>',
  })
  class ModusWcButtonGroup {
    @Input() variant?: string;
    @Input() orientation?: string;
    @Input() selectionType?: string;
    @Input() color?: string;
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-switch',
    standalone: true,
    template: '',
  })
  class ModusWcSwitch {
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() indeterminate = false;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() name?: string;
    @Input() required = false;
    @Input() size?: string;
    @Input() value = false;

    @Output() inputChange = new EventEmitter<CustomEvent<InputEvent> | Event>();
    @Output() inputBlur = new EventEmitter<void>();
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-input-label',
    standalone: true,
    template: '',
  })
  class ModusWcInputLabel {}

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-input-feedback',
    standalone: true,
    template: '',
  })
  class ModusWcInputFeedback {}

  return {
    ModusWcButton,
    ModusWcIcon,
    ModusWcDropdownMenu,
    ModusWcButtonGroup,
    ModusWcSwitch,
    ModusWcInputLabel,
    ModusWcInputFeedback,
  };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { FabuiModusWcSwitch } from '@hcworkspace/fabui/shared/common/ui';
import { ModeSettingsViewer3dComponent } from './mode-settings-viewer-3d.component';

describe('ModeSettingsViewer3dComponent', () => {
  let component: ModeSettingsViewer3dComponent;
  let fixture: ComponentFixture<ModeSettingsViewer3dComponent>;

  beforeEach(async () => {
    TestBed.overrideComponent(ModeSettingsViewer3dComponent, {
      set: {
        providers: [
          {
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: 'projects', loader: { en: () => Promise.resolve({}) } },
            multi: true,
          },
        ],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        ModeSettingsViewer3dComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {}, 'projects/en': {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection()],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ModeSettingsViewer3dComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the settings dropdown menu closed by default', () => {
    const dropdown = fixture.debugElement.query(By.css('modus-wc-dropdown-menu'));

    expect(dropdown).toBeTruthy();
    expect(dropdown.componentInstance.menuVisible).toBe(false);
  });

  it('should render the colorize and tags switches with the colorize switch on by default', () => {
    const switches = fixture.debugElement.queryAll(By.directive(FabuiModusWcSwitch));

    expect(switches.length).toBe(2);
    expect(switches[0].componentInstance.value()).toBe(true);
    expect(switches[1].componentInstance.value()).toBeFalsy();
  });

  it('should render the select-by button group with assemblies, WPs, and parts options', () => {
    const buttons = fixture.nativeElement.querySelectorAll('modus-wc-button-group modus-wc-button');

    expect(buttons.length).toBe(3);
  });

  it('should stop click propagation on the dropdown menu', () => {
    const dropdown = fixture.nativeElement.querySelector('modus-wc-dropdown-menu');
    const clickEvent = new MouseEvent('click', { bubbles: true });
    const stopPropagationSpy = jest.spyOn(clickEvent, 'stopPropagation');

    dropdown.dispatchEvent(clickEvent);

    expect(stopPropagationSpy).toHaveBeenCalled();
  });
});
