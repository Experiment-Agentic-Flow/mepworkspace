import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsComponent } from './column-options.component';

describe('ColumnOptionsComponentTsComponent', () => {
  let component: ColumnOptionsComponent;
  let fixture: ComponentFixture<ColumnOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnOptionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
