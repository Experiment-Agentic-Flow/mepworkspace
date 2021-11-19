import { Component, EventEmitter, ViewChild } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxToolbarModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { ToolbarTemplatesComponent } from './toolbar-templates.component';
import { RouterTestingModule } from '@angular/router/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';

@Component({
  template: `<dx-toolbar [hoverStateEnabled]="true" [items]="toolbarItems" [ngStyle]="{ height: '55px' }">
    <mep-toolbar-templates id="templates" (toolbarItemClicked)="onToolbarItemClicked($event)"></mep-toolbar-templates>
  </dx-toolbar>`,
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

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxToolbarModule, DevextremeTestDoublesModule, RouterTestingModule.withRoutes([])],
        declarations: [ToolbarTemplatesComponent, WrapperComponent],
      }).compileComponents();
    })
  );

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
      { buttonId: 'customButton', buttonTemplate: 'customAction' },
    ].forEach((testCase) => {
      it(`should invoke the toolbar items click event handler when the ${testCase.buttonTemplate} item clicked`, () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;

        const toolbarItem = {
          id: testCase.buttonId,
          template: testCase.buttonTemplate,
          itemClicked: jasmine.createSpy('itemClicked'),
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

    it('should emit the toolbarItemClicked event when duplicate is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'duplicateAction',
          disableItem$: of(false),
          tooltipText$: of('dont eat yellow snow'),
        },
      ];

      fixture.detectChanges();
      tick(100);

      const duplicateButton = fixture.debugElement.nativeElement.querySelector('#duplicateButton') as HTMLElement;
      duplicateButton.click();

      expect(component.actionResult).toBe('duplicate');
    }));

    it('should emit the toolbarItemClicked event when attachments is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'attachmentsAction',
          disableItem$: of(false),
          tooltipText$: of('dont eat yellow snow'),
        },
      ];

      fixture.detectChanges();
      tick(100);

      const attachmentsButton = fixture.debugElement.nativeElement.querySelector('#attachmentsButton') as HTMLElement;
      attachmentsButton.click();

      expect(component.actionResult).toBe('attachments');
    }));
  });

  describe('dropDownButtonAction', () => {
    it(`should invoke the dropDownButton items click event handler when an item in the dropdown is clicked`, () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;

      const toolbarItem = {
        template: 'dropDownButtonAction',
        items: [{ id: 'test_item', itemClicked: jasmine.createSpy('itemClicked') }],
      };
      component.toolbarItems = [toolbarItem];

      fixture.detectChanges();

      const button = fixture.debugElement.nativeElement.querySelector(`#test_item`) as HTMLElement;
      button.click();

      expect(toolbarItem.items[0].itemClicked).toHaveBeenCalledWith(toolbarItem.items[0]);
    });
  });

  describe('customAction', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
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

        const buttonImage = fixture.debugElement.nativeElement.querySelector('#imageButtonId img') as HTMLImageElement;
        expect(buttonImage.src).toContain('button-image.svg');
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
        expect(button.innerText).toEqual('button-text');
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

        const popupWrapperEl = { style: { padding: '16' } }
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
        targetComponent.onActionPopupHidden();
        fixture.detectChanges();

        expect(targetComponent.activeItemId).toBeUndefined();
        expect(targetComponent.activeActionPopupTarget).toBeUndefined();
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
        expect(buttonTooltip.innerText).toEqual('tooltip-text');
      });

      it('should display the tooltip text specified as an observable', () => {
        component.toolbarItems = [{ ...customButton, tooltipText$: of('tooltip-text') }];
        fixture.detectChanges();

        const buttonTooltip = fixture.debugElement.nativeElement.querySelector(
          '#tooltip_customButtonId'
        ) as HTMLElement;
        expect(buttonTooltip.innerText).toEqual('tooltip-text');
      });

      it('should display the tooltip text the first time its hovered over', () => {
        fixture.detectChanges();
        const targetComponent = fixture.componentInstance.targetComponent;

        expect(() => targetComponent.onShowing({})).not.toThrow();
      });
    });
  });
});
