import { Component, Input } from '@angular/core';
import { async, TestBed } from '@angular/core/testing';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { BaseCellTemplateComponent } from './base-cell-template.component';

@Component({ selector: 'mock-cell-template' })
class MockCellTemplate extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
}

describe('MEPGridComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MockCellTemplate],
      providers: []
    }).compileComponents();
  }));

  it('should return cell manually changed status', () => {
    const fixture = TestBed.createComponent(MockCellTemplate);
    const component = fixture.componentInstance;
    component.extensionMethods = {
      isCellManuallyChanged() {
        return true;
      }
    };

    expect(component.isCellManuallyChanged(<any>{})).toBeTruthy();
  });

  it('should return cell manually changed status as false if extension methods not defined', () => {
    const fixture = TestBed.createComponent(MockCellTemplate);
    const component = fixture.componentInstance;
    expect(component.isCellManuallyChanged(<any>{})).toBeFalsy();
  });

});
