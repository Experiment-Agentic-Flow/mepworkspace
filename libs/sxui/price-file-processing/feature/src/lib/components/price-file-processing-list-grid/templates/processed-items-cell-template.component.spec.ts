import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProcessedItemsTemplateComponent } from './processed-items-cell-template.component';
import { Directive, Input } from '@angular/core';

describe('PriceRequestListGridComponent', () => {
  let component: ProcessedItemsTemplateComponent;
  let fixture: ComponentFixture<ProcessedItemsTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcessedItemsTemplateComponent, DxTemplateStubDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessedItemsTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
