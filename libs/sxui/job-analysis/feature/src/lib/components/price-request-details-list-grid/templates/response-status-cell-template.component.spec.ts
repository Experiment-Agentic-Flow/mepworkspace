import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseStatusCellTemplateComponent } from './response-status-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('ResponseStatusCellTemplateComponent', () => {
  let component: ResponseStatusCellTemplateComponent;
  let fixture: ComponentFixture<ResponseStatusCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResponseStatusCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResponseStatusCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
