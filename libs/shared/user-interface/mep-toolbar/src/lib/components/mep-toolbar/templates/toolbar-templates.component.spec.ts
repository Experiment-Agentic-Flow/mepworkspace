import { Component, EventEmitter, signal, ViewChild, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SvgIconComponent } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { ToolbarTemplatesComponent } from './toolbar-templates.component';
import { provideNgReflectAttributes } from '@angular/core';

@Component({
  template: `<dx-toolbar [hoverStateEnabled]="true" [items]="toolbarItems" [ngStyle]="{ height: '55px' }">
    <mep-toolbar-templates id="templates" (toolbarItemClicked)="onToolbarItemClicked($event)"></mep-toolbar-templates>
  </dx-toolbar>`,
  standalone: false,
})
class WrapperComponent {
  @ViewChild(ToolbarTemplatesComponent) targetComponent: ToolbarTemplatesComponent;
  hoverStateEnabled: boolean;
  toolbarItems = [];
  actionItemClicked: EventEmitter<any> = new EventEmitter();
  actionResult = '';
  onToolbarItemClicked(e) {
    this.actionResult = e;
  }
}

describe('ToolbarTemplatesComponent', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: WrapperComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxToolbarModule,
        DevextremeTestDoublesModule,
        RouterTestingModule.withRoutes([]),
        MockComponent(SvgIconComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ToolbarTemplatesComponent, WrapperComponent],
      providers: [provideNgReflectAttributes(), provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('onItemClicked', () => {
    it('should emit the toolbarItemClicked event when delete is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'deleteAction',
          disableItem$: of(false),
          tooltipText: 'dont eat yellow snow',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const deleteButton = fixture.debugElement.nativeElement.querySelector('#deleteButton') as HTMLElement;
      deleteButton.click();

      expect(component.actionResult).toBe('delete');
    }));

    it('should emit the toolbarItemClicked event when edit is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'editAction',
          disableItem$: of(false),
          tooltipText: 'dont eat yellow snow',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const deleteButton = fixture.debugElement.nativeElement.querySelector('#editButton') as HTMLElement;
      deleteButton.click();

      expect(component.actionResult).toBe('edit');
    }));

    it('should emit the toolbarItemClicked event when create is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'createAction',
          disableItem$: of(false),
          tooltipText: 'dont eat yellow snow',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const deleteButton = fixture.debugElement.nativeElement.querySelector('#createButton') as HTMLElement;
      deleteButton.click();

      expect(component.actionResult).toBe('create');
    }));

    it('should give preference to action id if it has one', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          id: 'customButtonId',
          location: 'after',
          template: 'createAction',
          disableItem$: of(false),
        },
      ];

      fixture.detectChanges();
      tick(100);

      const createButton = fixture.debugElement.nativeElement.querySelector('#customButtonId') as HTMLElement;
      createButton.click();

      expect(component.actionResult).toBe('create');
    }));

    [
      { buttonId: 'deleteButton', buttonTemplate: 'deleteAction' },
      { buttonId: 'editButton', buttonTemplate: 'editAction' },
      { buttonId: 'addButton', buttonTemplate: 'addAction' },
      { buttonId: 'createButton', buttonTemplate: 'createAction' },
      { buttonId: 'selectButton', buttonTemplate: 'selectAction' },
      { buttonId: 'customButton', buttonTemplate: 'customAction' },
    ].forEach((testCase) => {
      it(`should invoke the toolbar items click event handler when the ${testCase.buttonTemplate} item clicked`, () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;

        const toolbarItem = {
          id: testCase.buttonId,
          template: testCase.buttonTemplate,
          itemClicked: jest.fn(),
          hideItem$: of(false),
        };
        component.toolbarItems = [toolbarItem];

        fixture.detectChanges();
        const button = fixture.debugElement.nativeElement.querySelector(`#${testCase.buttonId}`) as HTMLElement;
        button.click();

        expect(toolbarItem.itemClicked).toHaveBeenCalledWith(toolbarItem);
      });
    });

    it('should handle click event when custom button is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const emits = [];
      component.toolbarItems = [
        {
          id: 'test-button-id',
          location: 'after',
          template: 'customAction',
          itemClicked: (_) => {
            emits.push('Custom button clicked.');
          },
        },
      ];

      fixture.detectChanges();
      tick(100);

      const actionButton = fixture.debugElement.nativeElement.querySelector('#test-button-id') as HTMLElement;
      actionButton.click();

      expect(emits[0]).toEqual('Custom button clicked.');
    }));

    it('should set the route on the anchor to the url', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'linkAction',
          url: '/estimates/test',
          text: 'Test link',
          hideItem$: of(false),
        },
      ];

      fixture.detectChanges();

      tick();
      const link = fixture.debugElement.nativeElement.querySelector('.link') as HTMLAnchorElement;

      expect(link.href).toContain('/estimates/test');
    }));
  });

  describe('dropDownButtonAction', () => {
    it(`should invoke the dropDownButton items click event handler when an item in the dropdown is clicked`, () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;

      const toolbarItem = {
        template: 'dropDownButtonAction',
        items: [{ id: 'test_item', itemClicked: jest.fn() }],
      };
      component.toolbarItems = [toolbarItem];

      fixture.detectChanges();

      const button = fixture.debugElement.nativeElement.querySelector(`#test_item`) as HTMLElement;
      button.click();

      expect(toolbarItem.items[0].itemClicked).toHaveBeenCalledWith(toolbarItem.items[0]);
    });
  });

  describe('addDropDownButtonAction', () => {
    it(`should invoke the addDropDownButton items click event handler when an item in the dropdown is clicked`, () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;

      const toolbarItem = {
        template: 'addDropDownButtonAction',
        items: [{ id: 'test_item', itemClicked: jest.fn() }],
      };
      component.toolbarItems = [toolbarItem];

      fixture.detectChanges();

      console.log(fixture.debugElement.nativeElement.innerHTML);

      const button = fixture.debugElement.nativeElement.querySelector(`#test_item`) as HTMLElement;
      button.click();

      expect(toolbarItem.items[0].itemClicked).toHaveBeenCalledWith(toolbarItem.items[0]);
    });

    it(`should show an svg image if imageSrc is set`, () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;

      const toolbarItem = {
        template: 'addDropDownButtonAction',
        items: [
          {
            id: 'test_item',
            itemClicked: jest.fn(),
            imageSrc: 'assets/shared/images/ai-outline.svg',
          },
        ],
      };
      component.toolbarItems = [toolbarItem];

      fixture.detectChanges();

      const svgIconElement = fixture.debugElement.nativeElement.querySelector('.dropdown-menu-item-svg');
      expect(svgIconElement).not.toBeNull();

      const iconClassElement = fixture.debugElement.nativeElement.querySelector('.dropdown-menu-item-icon');
      expect(iconClassElement).toBeNull();
    });

    it(`should show a ticon if the iconClass is set`, () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;

      const toolbarItem = {
        template: 'addDropDownButtonAction',
        items: [
          {
            id: 'test_item',
            itemClicked: jest.fn(),
            iconClass: 'ticon ticon-add',
          },
        ],
      };
      component.toolbarItems = [toolbarItem];

      fixture.detectChanges();

      const svgIconElement = fixture.debugElement.nativeElement.querySelector('.dropdown-menu-item-svg');
      expect(svgIconElement).toBeNull();

      const iconClassElement = fixture.debugElement.nativeElement.querySelector('.dropdown-menu-item-icon');
      expect(iconClassElement).not.toBeNull();
    });
  });

  describe('customAction', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
    });

    it('should add .hidden class to container when hideItem$ emits true', () => {
      const hiddenButton = {
        id: 'hiddenButtonId',
        template: 'customAction',
        hideItem$: of(true),
      };
      component.toolbarItems = [hiddenButton];
      fixture.detectChanges();

      const containerElement = fixture.debugElement.nativeElement.querySelector(
        '#hiddenButtonIdContainer'
      ) as HTMLElement;
      expect(containerElement).toBeTruthy();
      expect(containerElement.className).toContain('hidden');
      const hiddenButtonElement = fixture.debugElement.nativeElement.querySelector(
        '#hiddenButtonId'
      ) as HTMLButtonElement;
      expect(hiddenButtonElement).toBeNull();
    });

    it('should add .hidden class to container when isVisible is false', () => {
      const hiddenButton = {
        id: 'hiddenButtonId',
        template: 'customAction',
        useSignals: true,
        isVisible: signal(false),
      };
      component.toolbarItems = [hiddenButton];
      fixture.detectChanges();

      const containerElement = fixture.debugElement.nativeElement.querySelector(
        '#hiddenButtonIdContainer'
      ) as HTMLElement;
      expect(containerElement).toBeTruthy();
      expect(containerElement.className).toContain('hidden');
      const hiddenButtonElement = fixture.debugElement.nativeElement.querySelector(
        '#hiddenButtonId'
      ) as HTMLButtonElement;
      expect(hiddenButtonElement).toBeNull();
    });

    describe('Button with custom css', () => {
      const customCssButton = {
        id: 'cssButtonId',
        template: 'customAction',
        templateCssClass: 'custom-css-class',
        hideItem$: of(false),
      };
      it('should apply the css specified', () => {
        component.toolbarItems = [customCssButton];
        fixture.detectChanges();

        const customButton = fixture.debugElement.nativeElement.querySelector('#cssButtonId') as HTMLButtonElement;
        expect(customButton.className).toContain('custom-css-class');
      });
    });

    describe('Button with image', () => {
      const customImageButton = {
        id: 'imageButtonId',
        template: 'customAction',
        imageSrc: 'button-image.svg',
        hideItem$: of(false),
      };
      it('should display the image specified', () => {
        component.toolbarItems = [customImageButton];
        fixture.detectChanges();

        const buttonImage = fixture.debugElement.nativeElement.querySelector(
          '#imageButtonId svg-icon'
        ) as HTMLImageElement;
        expect(buttonImage.getAttribute('ng-reflect-src')).toContain('button-image.svg');
      });

      it('should style the button for displaying an image', () => {
        component.toolbarItems = [customImageButton];
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#imageButtonId') as HTMLButtonElement;
        expect(button.className).toEqual('btn image-button');
      });
    });

    describe('Button with text', () => {
      const customTextButton = {
        id: 'textButtonId',
        template: 'customAction',
        text: 'button-text',
        hideItem$: of(false),
      };

      it('should display the text specified', () => {
        component.toolbarItems = [customTextButton];
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#textButtonId') as HTMLButtonElement;
        expect(button.textContent.trim()).toEqual('button-text');
      });

      it('should style the button for displaying text', () => {
        component.toolbarItems = [customTextButton];
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#textButtonId') as HTMLButtonElement;
        expect(button.className).toEqual('');
      });
    });

    describe('Button with popup', () => {
      const popupButton = {
        id: 'popupButtonA',
        template: 'customAction',
        showPopupOnClick: true,
        hideItem$: of(false),
      };

      it('should ONLY display the popup for the action that was clicked', async () => {
        component.toolbarItems = [popupButton, { ...popupButton, id: 'popupButtonB' }];
        fixture.detectChanges();

        const buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        buttonA.click();
        fixture.detectChanges();

        const popupA = fixture.debugElement.nativeElement.querySelector('#actionPopup_popupButtonA') as HTMLElement;
        const popupB = fixture.debugElement.nativeElement.querySelector('#actionPopup_popupButtonB') as HTMLElement;

        expect(popupA).toBeTruthy();
        expect(popupB).toBeNull();
      });

      it('should NOT display the popup when not configured to show a popup', () => {
        component.toolbarItems = [{ ...popupButton, showPopupOnClick: false }];
        fixture.detectChanges();

        const buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        buttonA.click();
        fixture.detectChanges();

        const popupA = fixture.debugElement.nativeElement.querySelector('#actionPopup_popupButtonA') as HTMLElement;

        expect(popupA).toBeNull();
      });

      it('should keep the button displayed in an active state when clicked', async () => {
        component.toolbarItems = [popupButton];
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        button.click();
        fixture.detectChanges();

        expect(button.className).toEqual('active');
      });

      it('should remove the active state when another item is clicked', () => {
        component.toolbarItems = [popupButton, { ...popupButton, id: 'popupButtonB' }];
        fixture.detectChanges();

        let buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        buttonA.click();
        let buttonB = fixture.debugElement.nativeElement.querySelector('#popupButtonB') as HTMLButtonElement;
        buttonB.click();
        fixture.detectChanges();

        buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;

        expect(buttonA.className).toEqual('');
      });

      it('should style the popup so that the embedded template will take up 100% of the popup', () => {
        const fixture = TestBed.createComponent(WrapperComponent);

        const popupWrapperEl = { style: { padding: '16' } };
        const popupContentEl = { style: { padding: '16' } };
        const args = {
          component: {
            content() {
              return popupContentEl;
            },
            _$content: [popupWrapperEl],
          },
        };
        fixture.detectChanges();

        // Act
        const targetComponent = fixture.componentInstance.targetComponent;
        targetComponent.onActionPopupShowing(args);

        // Asert
        expect(popupWrapperEl.style.padding).toEqual('0');
        expect(popupContentEl.style.padding).toEqual('0');
      });

      it('should hide the popup when clicked outside', () => {
        component.toolbarItems = [popupButton, { ...popupButton, id: 'popupButtonB' }];
        fixture.detectChanges();

        const buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        buttonA.click();
        fixture.detectChanges();

        const targetComponent = fixture.componentInstance.targetComponent;
        const isPopupVisible = signal(false);
        targetComponent.onActionPopupHidden({ isPopupVisible: isPopupVisible });
        fixture.detectChanges();

        expect(targetComponent.activeItemId).toBeUndefined();
        expect(targetComponent.activeActionPopupTarget).toBeUndefined();
      });

      it('should position popup to the left when location is "before"', () => {
        component.toolbarItems = [{ ...popupButton, location: 'before' }];
        fixture.detectChanges();

        const buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        buttonA.click();
        fixture.detectChanges();

        const popup = fixture.debugElement.nativeElement.querySelector('#actionPopup_popupButtonA') as HTMLElement;
        expect(popup).toBeTruthy();

        const position = popup.querySelector('dxo-position') as HTMLElement;
        expect(position).toBeTruthy();
        expect((position as any).my).toBe('top left');
        expect((position as any).at).toBe('left bottom');
      });

      it('should position popup to the right when location is "after"', () => {
        component.toolbarItems = [{ ...popupButton, location: 'after' }];
        fixture.detectChanges();

        const buttonA = fixture.debugElement.nativeElement.querySelector('#popupButtonA') as HTMLButtonElement;
        buttonA.click();
        fixture.detectChanges();

        const popup = fixture.debugElement.nativeElement.querySelector('#actionPopup_popupButtonA') as HTMLElement;
        expect(popup).toBeTruthy();

        const position = popup.querySelector('dxo-position') as HTMLElement;
        expect(position).toBeTruthy();
        expect((position as any).my).toBe('top right');
        expect((position as any).at).toBe('right bottom');
      });
    });

    describe('Tooltip', () => {
      const customButton = {
        id: 'customButtonId',
        template: 'customAction',
      };

      it('should display the tooltip text', () => {
        component.toolbarItems = [{ ...customButton, tooltipText: 'tooltip-text' }];
        fixture.detectChanges();

        const buttonTooltip = fixture.debugElement.nativeElement.querySelector(
          '#tooltip_customButtonId'
        ) as HTMLElement;
        expect(buttonTooltip.textContent).toEqual('tooltip-text');
      });

      it('should display the tooltip text specified as an observable', () => {
        component.toolbarItems = [{ ...customButton, tooltipText$: of('tooltip-text') }];
        fixture.detectChanges();

        const buttonTooltip = fixture.debugElement.nativeElement.querySelector(
          '#tooltip_customButtonId'
        ) as HTMLElement;
        expect(buttonTooltip.textContent).toEqual('tooltip-text');
      });

      it('should display the tooltip text the first time its hovered over', () => {
        fixture.detectChanges();
        const targetComponent = fixture.componentInstance.targetComponent;

        expect(() => targetComponent.onShowing({})).not.toThrow();
      });
    });
  });

  describe('toolbarSeparator', () => {
    it('should render a toolbar separator with a separator line within when isVisible is true', () => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
      component.toolbarItems = [
        {
          template: 'toolbarSeparator',
          location: 'before',
          isVisible: signal(true),
        },
      ];

      fixture.detectChanges();

      const separator = fixture.debugElement.nativeElement.querySelector('.toolbar-separator') as HTMLElement;
      expect(separator).toBeTruthy();
      const separatorLine = separator.querySelector('.separator-line') as HTMLElement;
      expect(separatorLine).toBeTruthy();
    });

    it('should not render a toolbar separator when isVisible is false', () => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
      component.toolbarItems = [
        {
          template: 'toolbarSeparator',
          location: 'before',
          isVisible: signal(false),
        },
      ];

      fixture.detectChanges();

      const separator = fixture.debugElement.nativeElement.querySelector('.toolbar-separator') as HTMLElement;
      expect(separator).toBeTruthy();
      const separatorLine = separator.querySelector('.separator-line') as HTMLElement;
      expect(separatorLine).toBeNull();
    });
  });

  describe('resolveTooltipTarget', () => {
    it('should return element matching tooltipTargetSelector when it exists', () => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const fallbackTarget = document.createElement('div');
      const scopedTarget = document.createElement('button');
      scopedTarget.id = 'tooltip-target';
      document.body.appendChild(scopedTarget);

      const resolved = component.targetComponent.resolveTooltipTarget(
        { tooltipTargetSelector: '#tooltip-target' } as any,
        fallbackTarget
      );

      expect(resolved).toBe(scopedTarget);

      scopedTarget.remove();
    });

    it('should fall back to original target when tooltipTargetSelector does not match', () => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const fallbackTarget = document.createElement('div');

      const resolved = component.targetComponent.resolveTooltipTarget(
        { tooltipTargetSelector: '#missing-tooltip-target' } as any,
        fallbackTarget
      );

      expect(resolved).toBe(fallbackTarget);
    });
  });

  describe('getSanitizedTooltipHtml', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should preserve <br> tags in tooltip text', () => {
      const result = component.targetComponent.getSanitizedTooltipHtml('Line one.<br><br>Line two.');

      expect(result).toBe('Line one.<br><br>Line two.');
    });

    it('should return plain text unchanged when no HTML is present', () => {
      const result = component.targetComponent.getSanitizedTooltipHtml('Simple tooltip');

      expect(result).toBe('Simple tooltip');
    });

    it('should return empty string when given null', () => {
      const result = component.targetComponent.getSanitizedTooltipHtml(null);

      expect(result).toBe('');
    });

    it('should strip unsafe tags while preserving safe content', () => {
      const result = component.targetComponent.getSanitizedTooltipHtml('Hello<script>alert("xss")</script><br>World');

      expect(result).not.toContain('<script>');
      expect(result).toContain('Hello');
      expect(result).toContain('<br>');
      expect(result).toContain('World');
    });
  });
});
