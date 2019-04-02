import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSizeComponent } from './new-size.component';
import { FormsModule } from '@angular/forms';

describe('NewSizeComponent', () => {
  let component: NewSizeComponent;
  let fixture: ComponentFixture<NewSizeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [        FormsModule],
      declarations: [ NewSizeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewSizeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
