import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports:[RouterTestingModule],
      providers: [
        provideZoneChangeDetection()
      ]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create the component', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should have a title', () => {
    expect(createComponent().title).toBeDefined();
  });

});
