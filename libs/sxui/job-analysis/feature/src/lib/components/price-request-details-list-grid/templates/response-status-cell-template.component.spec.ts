import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseStatusCellTemplateComponent } from './response-status-cell-template.component';

describe('ResponseStatusCellTemplateComponent', () => {
  let component: ResponseStatusCellTemplateComponent;
  let fixture: ComponentFixture<ResponseStatusCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResponseStatusCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ResponseStatusCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
