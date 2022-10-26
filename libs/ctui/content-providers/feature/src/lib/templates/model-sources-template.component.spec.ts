import { TestBed } from '@angular/core/testing';
import { ModelSourcesTemplateComponent } from './model-sources-template.component';
import { MockDirective } from 'ng-mocks';
import { DxTemplateDirective } from 'devextreme-angular';

describe('ModelSourcesTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ModelSourcesTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ModelSourcesTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});