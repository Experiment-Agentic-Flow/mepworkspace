import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTrayItemNumberTagComponent } from './cable-tray-item-number-tag.component';

describe('CableTrayItemNumberTagComponent', () => {
  let component: CableTrayItemNumberTagComponent;
  let fixture: ComponentFixture<CableTrayItemNumberTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTrayItemNumberTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTrayItemNumberTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
