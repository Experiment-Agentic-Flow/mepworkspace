import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseActionsCellTemplateComponent } from './response-actions-cell-template.component';

describe('PriceRequestListGridComponent', () => {
  let component: ResponseActionsCellTemplateComponent;
  let fixture: ComponentFixture<ResponseActionsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResponseActionsCellTemplateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResponseActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});