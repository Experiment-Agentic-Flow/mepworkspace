// tslint:disable
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Injectable,
  provideZoneChangeDetection,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { ElementRef } from '@angular/core';
import { CustomScrollDirective } from './custom-scroll.directive';

@Injectable()
class MockElementRef {
  nativeElement = {};
}

@Component({
  template: ` <div appCustomScroll></div> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DirectiveTestComponent {}

describe('CustomScrollDirective', () => {
  let fixture: ComponentFixture<DirectiveTestComponent>;
  let component: DirectiveTestComponent;
  let directiveEl;
  let directive;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [CustomScrollDirective, DirectiveTestComponent],
      providers: [{ provide: ElementRef, useClass: MockElementRef }, provideZoneChangeDetection()],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(DirectiveTestComponent);
    component = fixture.componentInstance;
    directiveEl = fixture.debugElement.query(By.directive(CustomScrollDirective));
    directive = directiveEl.injector.get(CustomScrollDirective);
  });

  it('should run a directive', async () => {
    expect(component).toBeTruthy();
    expect(directive).toBeTruthy();
  });

  it('should run #onScrollEvent()', async () => {
    directive.eleRef = directive.eleRef || {};
    directive.eleRef.nativeElement = {
      scrollTop: {},
      offsetHeight: {},
      scrollHeight: {},
    };
    directive.onScrollEvent({});
  });

  it('should set disableBtn to true if top is 0', async () => {
    directive.eleRef = directive.eleRef || {};
    directive.eleRef.nativeElement = {
      scrollTop: {},
      offsetHeight: {},
      scrollHeight: {},
    };
    directive.onScrollEvent({ top: 0 });
    expect(directive.disableBtn).toBe(true);
  });
});
