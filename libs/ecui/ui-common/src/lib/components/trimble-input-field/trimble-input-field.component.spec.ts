import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TrimbleInputFieldComponent } from './trimble-input-field.component';

describe('TrimbleInputFieldComponent', () => {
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

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should append the error class when error text is null or empty', () => {
      component.errorText = null;
      component.ngOnInit();

      component.errorText = '';
      component.ngOnInit();
      expect(component.className).toEqual("--errors --errors ");
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
