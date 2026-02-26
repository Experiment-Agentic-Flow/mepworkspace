import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TrimbleInputFieldComponent } from './trimble-input-field.component';

describe('TrimbleInputComponent', () => {
  let component: TrimbleInputFieldComponent;
  let fixture: ComponentFixture<TrimbleInputFieldComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [ TrimbleInputFieldComponent ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleInputFieldComponent);
    component = fixture.componentInstance;
    component.errorText = '';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("ngOnInit - if error is empty apply class name",()=>{
    component.errorText = null;
    component.ngOnInit();

    component.errorText = '';
    component.ngOnInit();
    expect(component.className).toEqual("--errors --errors ");
  })

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
