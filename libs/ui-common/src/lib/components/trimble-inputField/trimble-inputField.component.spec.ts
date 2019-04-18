import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleInputfieldComponent } from './trimble-inputField.component';



describe('TrimbleInputComponent', () => {
  let component: TrimbleInputfieldComponent;
  let fixture: ComponentFixture<TrimbleInputfieldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrimbleInputfieldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleInputfieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
