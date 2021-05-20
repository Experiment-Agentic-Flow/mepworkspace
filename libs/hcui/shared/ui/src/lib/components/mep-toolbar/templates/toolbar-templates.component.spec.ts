import { Component, EventEmitter } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DxTemplateModule, DxToolbarModule,DxTooltipModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { ToolbarTemplates } from './toolbar-templates.component';

@Component({
  template: `<dx-toolbar 
  [hoverStateEnabled]="true"
  [items]="toolbarItems"
  [ngStyle]="{'height': '55px'}"
 >     
  <mep-toolbar-templates  
        (toolbarItemClicked)="onToolbarItemClicked($event)"
    ></mep-toolbar-templates>
</dx-toolbar>`,
})
class WrapperComponent {
  hoverStateEnabled: boolean;
  toolbarItems = [];
  actionItemClicked: EventEmitter<any> = new EventEmitter();
  actionResult = ""
  onToolbarItemClicked(e){   
    this.actionResult = e;
  }
}

describe('ToolbarTemplates', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxToolbarModule, DxTemplateModule, DxTooltipModule],
        declarations: [ToolbarTemplates, WrapperComponent],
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
      component.toolbarItems =  [
        {
          location: "after", 
          template: "deleteAction",        
          disableItem$: of(false),
          tooltipText: "dont eat yellow snow"
        }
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
      component.toolbarItems =  [
        {
          location: "after", 
          template: "editAction",        
          disableItem$: of(false),
          tooltipText: "dont eat yellow snow"
        }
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
      component.toolbarItems =  [
        {
          location: "after", 
          template: "createAction",        
          disableItem$: of(false),
          tooltipText: "dont eat yellow snow"
        }
      ];
  
      fixture.detectChanges();
      tick(100);
      
      const deleteButton = fixture.debugElement.nativeElement.querySelector('#createButton') as HTMLElement;
      deleteButton.click();
      
      expect(component.actionResult).toBe('create');
    }));

  });

  


});


