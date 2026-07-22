/// <reference types="jest" />

jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, HostBinding, HostListener, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-button',
    standalone: true,
    template: '<ng-content></ng-content>',
  })
  class ModusWcButton {
    @Input() @HostBinding('attr.color') color?: string;
    @Input() @HostBinding('attr.variant') variant?: string;
    @Input() customClass = '';
    @HostBinding('class') get hostClass() {
      return this.customClass;
    }
    @Input() disabled = false;
    @Input() fullWidth = false;
    @Input() pressed = false;
    @Input() shape?: string;
    @Input() size?: string;
    @Input() type?: string;
    @HostListener('click') _onClick() {
      this.buttonClick.emit();
    }
    @Output() buttonClick = new EventEmitter<void>();
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-icon',
    standalone: true,
    template: '',
  })
  class ModusWcIcon {
    @Input() customClass?: string;
    @Input() decorative = false;
    @Input() name?: string;
    @Input() size?: string;
    @Input() variant?: string;
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-tooltip',
    standalone: true,
    template: '<ng-content></ng-content>',
  })
  class ModusWcTooltip {
    @Input() content?: string;
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() forceOpen = false;
    @Input() position?: string;
    @Input() tooltipId?: string;
    @Output() dismissEscape = new EventEmitter<void>();
  }

  return { ModusWcButton, ModusWcIcon, ModusWcTooltip };
});

import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiToolbarComponent, ToolbarToolId } from './toolbar.component';

@Component({
  standalone: true,
  imports: [FabuiToolbarComponent],
  template: `
    <fabui-toolbar
      [orientation]="'vertical'"
      [dock]="'viewport'"
      [positionX]="'end'"
      [positionY]="'center'"
      [fullHeight]="true"
      [showActiveState]="true"
      [tools]="['zoom-in', 'zoom-out', 'pan']"
      (toolSelected)="onViewportTool($event)"
    />

    <div class="host-layout">
      <fabui-toolbar
        [orientation]="'horizontal'"
        [dock]="'host'"
        [positionX]="'start'"
        [positionY]="'top'"
        [fullWidth]="true"
        [buttonColor]="'warning'"
        [buttonHasBackground]="true"
        [tools]="hostTools"
        (toolSelected)="onHostTool($event)"
      />
    </div>

    <fabui-toolbar
      [orientation]="'vertical'"
      [dock]="'host'"
      [positionX]="'center'"
      [positionY]="'top'"
      [fullHeight]="true"
      [showActiveState]="true"
      [tools]="['bill-of-materials']"
      [activeTool]="controlledActiveTool"
    />

    <fabui-toolbar
      [orientation]="'vertical'"
      [dock]="'host'"
      [tools]="['filter']"
      [toolBadges]="filterBadges"
      [toolTooltips]="filterTooltips"
    />
  `,
})
class ToolbarHostComponent {
  hostTools: ToolbarToolId[] = ['refresh', 'close'];
  controlledActiveTool: ToolbarToolId | null = null;
  viewportSelection: ToolbarToolId | null = null;
  hostSelection: ToolbarToolId | null = null;
  filterBadges: Partial<Record<ToolbarToolId, number>> = {};
  filterTooltips: Partial<Record<ToolbarToolId, string>> = {};

  onViewportTool(event: { id: ToolbarToolId } | null): void {
    this.viewportSelection = event?.id ?? null;
  }

  onHostTool(event: { id: ToolbarToolId } | null): void {
    this.hostSelection = event?.id ?? null;
  }
}

describe('FabuiToolbarComponent', () => {
  let fixture: ComponentFixture<ToolbarHostComponent>;
  let host: ToolbarHostComponent;

  beforeEach(async () => {
    TestBed.overrideComponent(FabuiToolbarComponent, {
      set: {
        // Avoid lazy scope loading in unit tests; translations are provided inline via TranslocoTestingModule.
        providers: [],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        ToolbarHostComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedUI: {
                toolbar: {
                  labels: {
                    info: 'Info',
                    filter: 'Filters',
                    settings: 'Settings',
                    zoomIn: 'Zoom In',
                    zoomOut: 'Zoom Out',
                    pan: 'Pan',
                    select: 'Select',
                    add: 'Add',
                    edit: 'Edit',
                    delete: 'Delete',
                    refresh: 'Refresh',
                    close: 'Close',
                    detach: 'Detach',
                    attach: 'Attach',
                    billOfMaterials: 'Bill of Materials',
                    workPackages: 'Work Packages',
                    assemblies: 'Assemblies',
                    projectModels: 'Project Models',
                  },
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ToolbarHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render tools from the input list when configured', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const viewportToolbarButtons = toolbars[0].queryAll(By.css('modus-wc-button'));

    expect(viewportToolbarButtons.length).toBe(3);
  });

  it('should ignore unknown tool ids safely when tool list contains invalid values', () => {
    host.hostTools = ['refresh', 'close', 'unknown-tool' as ToolbarToolId];
    fixture.detectChanges();

    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const hostToolbarButtons = toolbars[1].queryAll(By.css('modus-wc-button'));

    expect(hostToolbarButtons.length).toBe(2);
  });

  it('should emit selected tool id when a toolbar button is clicked', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const hostToolbarButtons = toolbars[1].queryAll(By.css('modus-wc-button'));

    hostToolbarButtons[0].triggerEventHandler('click');
    fixture.detectChanges();

    expect(host.hostSelection).toBe('refresh');
  });

  it('should apply vertical viewport layout classes when orientation and docking are set', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const viewportRoot = toolbars[0].query(By.css('.fabui-toolbar-host')).nativeElement as HTMLElement;

    expect(viewportRoot.classList.contains('fabui-toolbar--vertical')).toBe(true);
    expect(viewportRoot.classList.contains('fabui-toolbar--dock-viewport')).toBe(true);
    expect(viewportRoot.classList.contains('fabui-toolbar--x-end')).toBe(true);
    expect(viewportRoot.classList.contains('fabui-toolbar--y-center')).toBe(true);
    expect(viewportRoot.classList.contains('fabui-toolbar--full-height')).toBe(true);
  });

  it('should apply horizontal host layout and full width classes when configured', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const hostRoot = toolbars[1].query(By.css('.fabui-toolbar-host')).nativeElement as HTMLElement;

    expect(hostRoot.classList.contains('fabui-toolbar--horizontal')).toBe(true);
    expect(hostRoot.classList.contains('fabui-toolbar--dock-host')).toBe(true);
    expect(hostRoot.classList.contains('fabui-toolbar--full-width')).toBe(true);
    expect(hostRoot.classList.contains('fabui-toolbar--x-start')).toBe(true);
    expect(hostRoot.classList.contains('fabui-toolbar--y-top')).toBe(true);
  });

  it('should select a tool on first click and deselect it on second click when toggle is active', () => {
    const toolbar = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent))[0];
    const buttons = toolbar.queryAll(By.css('modus-wc-button'));

    // First click — selects the tool
    buttons[1].triggerEventHandler('click');
    fixture.detectChanges();
    expect(toolbar.queryAll(By.css('.fabui-toolbar-button--selected')).length).toBe(1);

    // Second click — toggles off (deselects)
    buttons[1].triggerEventHandler('click');
    fixture.detectChanges();
    expect(toolbar.queryAll(By.css('.fabui-toolbar-button--selected')).length).toBe(0);
  });

  it('should apply custom button color and filled variant when configured', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const hostToolbarButtons = toolbars[1].queryAll(By.css('modus-wc-button'));
    const firstHostButton = hostToolbarButtons[0].nativeElement as HTMLElement;

    expect(firstHostButton.getAttribute('color')).toBe('warning');
    expect(firstHostButton.getAttribute('variant')).toBe('filled');
  });

  it('should show tool as selected when controlled by activeTool input', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const controlledToolbar = toolbars[2];
    const button = controlledToolbar.query(By.css('modus-wc-button')).nativeElement as HTMLElement;

    host.controlledActiveTool = 'bill-of-materials';
    fixture.detectChanges();

    expect(button.getAttribute('color')).toBe('tertiary');
  });

  it('should clear selected state when activeTool input is set to null', () => {
    const toolbars = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent));
    const controlledToolbar = toolbars[2];
    const button = controlledToolbar.query(By.css('modus-wc-button')).nativeElement as HTMLElement;

    host.controlledActiveTool = 'bill-of-materials';
    fixture.detectChanges();
    expect(button.getAttribute('color')).toBe('tertiary');

    host.controlledActiveTool = null;
    fixture.detectChanges();
    expect(button.getAttribute('color')).toBe('tertiary');
  });

  describe('toolBadges and toolTooltips', () => {
    it('should use the default filter label Filters when no toolTooltips override is provided', () => {
      const filterToolbar = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent))[3];
      const tooltip = filterToolbar.query(By.directive(ModusWcTooltip));
      expect(tooltip.componentInstance.content).toBe('Filters');
    });

    it('should apply filter-has-active class to icon wrapper when toolBadges has a count for filter', () => {
      host.filterBadges = { filter: 2 };
      fixture.detectChanges();

      const filterToolbar = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent))[3];
      const iconWrapper = filterToolbar.query(By.css('.fabui-toolbar-icon-wrapper'));
      expect(iconWrapper.nativeElement.classList.contains('filter-has-active')).toBe(true);
    });

    it('should not apply filter-has-active class when toolBadges count is zero', () => {
      host.filterBadges = { filter: 0 };
      fixture.detectChanges();

      const filterToolbar = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent))[3];
      const iconWrapper = filterToolbar.query(By.css('.fabui-toolbar-icon-wrapper'));
      expect(iconWrapper.nativeElement.classList.contains('filter-has-active')).toBe(false);
    });

    it('should use toolTooltips override for tooltip content when provided', () => {
      host.filterTooltips = { filter: '3 filter(s) active' };
      fixture.detectChanges();

      const filterToolbar = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent))[3];
      const tooltip = filterToolbar.query(By.directive(ModusWcTooltip));
      expect(tooltip.componentInstance.content).toBe('3 filter(s) active');
    });

    it('should fall back to default label when toolTooltips does not contain an entry for the tool', () => {
      host.filterTooltips = {};
      fixture.detectChanges();

      const filterToolbar = fixture.debugElement.queryAll(By.directive(FabuiToolbarComponent))[3];
      const tooltip = filterToolbar.query(By.directive(ModusWcTooltip));
      expect(tooltip.componentInstance.content).toBe('Filters');
    });
  });
});
