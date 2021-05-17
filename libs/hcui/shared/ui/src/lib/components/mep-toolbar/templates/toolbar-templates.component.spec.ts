import { Component, EventEmitter } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DxTemplateModule, DxToolbarModule } from 'devextreme-angular';
import { ToolbarTemplates } from './toolbar-templates.component';

@Component({
  template: `<dx-toolbar 
  [hoverStateEnabled]="true"
  [items]="toolbarItems"
  [ngStyle]="{'height': toolbarHeight + 'px'}"
 >    
  <mep-toolbar-templates  
      (actionItemClicked)="onItemClicked($event)"
  ></mep-toolbar-templates>
</dx-toolbar>`,
})
class WrapperComponent {
  hoverStateEnabled: boolean;
  items = [];
  actionItemClicked: EventEmitter<any> = new EventEmitter();
}

describe('ToolbarTemplates', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxToolbarModule, DxTemplateModule],
        declarations: [ToolbarTemplates, WrapperComponent],
      }).compileComponents();
    })
  );
  

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
