import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestManufacturerCellTemplateComponent } from './request-manufacturer-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('RequestManufacturerCellTemplateComponent', () => {
  let component: RequestManufacturerCellTemplateComponent;
  let fixture: ComponentFixture<RequestManufacturerCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestManufacturerCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RequestManufacturerCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
