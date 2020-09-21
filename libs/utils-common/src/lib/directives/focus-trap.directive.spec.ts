import {Component} from '@angular/core';
import {async, ComponentFixture, TestBed} from '@angular/core/testing';
import { FocusTrapDirective } from './focus-trap.directive';


@Component({
  template: `
    <div type="text" mepFocusTrap [canActivate]="isOpen" >
      <input type="text" id="first"/>
      <input type="text" id="second"/>
    </div>`
})
class TestFocusTrapComponent {
  isOpen = true;
}

describe('FocusTrapDirective', () => {
  let component: TestFocusTrapComponent;
  let fixture: ComponentFixture<TestFocusTrapComponent>;
  beforeEach(async(() => {
    TestBed.configureTestingModule(
      {
        declarations:[TestFocusTrapComponent, FocusTrapDirective]
      }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestFocusTrapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should activate focus trap', () => {
    //Todo
  });

  it('should deactivate focus trap', () => {
    //Todo
  });
});
