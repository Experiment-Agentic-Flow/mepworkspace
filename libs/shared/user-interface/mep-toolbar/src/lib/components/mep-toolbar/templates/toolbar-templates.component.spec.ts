import { Component, EventEmitter } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { ToolbarTemplatesComponent } from './toolbar-templates.component';
import { RouterTestingModule } from '@angular/router/testing';

@Component({
  template: `<dx-toolbar [hoverStateEnabled]="true" [items]="toolbarItems" [ngStyle]="{ height: '55px' }">
    <mep-toolbar-templates (toolbarItemClicked)="onToolbarItemClicked($event)"></mep-toolbar-templates>
  </dx-toolbar>`,
})
class WrapperComponent {
  hoverStateEnabled: boolean;
  toolbarItems = [];
  actionItemClicked: EventEmitter<any> = new EventEmitter();
  actionResult = '';
  onToolbarItemClicked(e) {
    this.actionResult = e;
  }
}

describe('ToolbarTemplatesComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxToolbarModule, DxTemplateModule, DxTooltipModule,
        RouterTestingModule.withRoutes([ ])],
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
      { actionButtonId: 'deleteButton', actionKey: 'deleteAction' },
      { actionButtonId: 'editButton', actionKey: 'editAction' },
      { actionButtonId: 'addButton', actionKey: 'addAction' },
      { actionButtonId: 'createButton', actionKey: 'createAction' },
    ].forEach((testCase) => {
      it(`should invoke the toolbar items click event handler when the ${testCase.actionKey} item clicked`, () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const component = fixture.componentInstance;

        const toolbarItem = {
          template: testCase.actionKey,
          itemClicked: jasmine.createSpy('itemClicked'),
        };
        component.toolbarItems = [toolbarItem];

        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector(`#${testCase.actionButtonId}`) as HTMLElement;
        button.click();

        expect(toolbarItem.itemClicked).toHaveBeenCalledWith(toolbarItem);
      });
    });

    it('should handle click event when common button is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const emits = [];
      component.toolbarItems = [
        {
          id:'test-button-id',
          location: 'after',
          template: 'commonButtonAction',
          itemClicked: (_) => {
            emits.push('Common button clicked.');
          },
        },
      ];

      fixture.detectChanges();
      tick(100);

      const actionButton = fixture.debugElement.nativeElement.querySelector('#test-button-id') as HTMLElement;
      actionButton.click();

      expect(emits[0]).toEqual('Common button clicked.');
    }));

    it('should set the route on the anchor to the url', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.toolbarItems = [
        {
          location: 'after',
          template: 'linkAction',
          url: '/estimates/test',
          text: "Test link",
          hideItem$: of(false)
        },
      ];
     
      fixture.detectChanges();

      tick();

      const link = fixture.debugElement.nativeElement.querySelector('.link') as HTMLAnchorElement;

      console.log(link.href);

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

 

});
