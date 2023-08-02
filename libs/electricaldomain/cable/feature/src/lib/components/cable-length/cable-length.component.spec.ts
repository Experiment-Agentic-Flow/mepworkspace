import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableLengthComponent } from './cable-length.component';
import { FormBuilder } from '@angular/forms';

describe('CableLengthComponent', () => {
  let component: CableLengthComponent;
  let fixture: ComponentFixture<CableLengthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableLengthComponent],
      providers:[provideMockStore({}), FormBuilder]
    }).compileComponents();

    fixture = TestBed.createComponent(CableLengthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
