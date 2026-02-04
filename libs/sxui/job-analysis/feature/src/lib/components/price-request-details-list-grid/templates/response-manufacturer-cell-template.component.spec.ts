import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseManufacturerCellTemplateComponent } from './response-manufacturer-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('ResponseManufacturerCellTemplateComponent', () => {
  let component: ResponseManufacturerCellTemplateComponent;
  let fixture: ComponentFixture<ResponseManufacturerCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResponseManufacturerCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResponseManufacturerCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
