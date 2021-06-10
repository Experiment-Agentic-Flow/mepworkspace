import { Component, EventEmitter, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MepToolbarComponent } from './mep-toolbar.component';


@Component({ selector: 'mep-toolbar-templates', template: '' })
class ToolbarTemplatesMock {
  @Output() toolbarItemClicked : EventEmitter<any> = new EventEmitter();
}


describe('MepToolbarComponent', () => {
  let component: MepToolbarComponent;
  let fixture: ComponentFixture<MepToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MepToolbarComponent, ToolbarTemplatesMock ],
      
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToolbarItemClicked', () => {
    it('should emit actionItemClicked', () => {
      const actionItemClickedEmitSpy =  spyOn(component.actionItemClicked,'emit');

      component.onToolbarItemClicked('delete');

      expect(actionItemClickedEmitSpy).toHaveBeenCalledWith('delete');
    });
  });
});
