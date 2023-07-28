import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RenameDrawingMenuDirective } from './rename-drawing-menu-dropdown.directive';
import { By } from '@angular/platform-browser';

@Component({
    template: `<div *renameDrawingMenuDropdown>Content</div>`,
})

class WrapperComponent {}

describe('RenameDrawingMenuDirective', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: WrapperComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WrapperComponent, RenameDrawingMenuDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
});

    it('should create an instance', () => {
        const directive = fixture.debugElement.queryAllNodes(By.directive(RenameDrawingMenuDirective))[0];
        expect(directive).toBeTruthy();
      });
});
