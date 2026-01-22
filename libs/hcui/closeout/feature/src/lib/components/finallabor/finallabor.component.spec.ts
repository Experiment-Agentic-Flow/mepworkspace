import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FinallaborComponent } from './finallabor.component';
import { MockComponent } from 'ng-mocks';
import { FinallaborcalculatorComponent } from '../finallaborcalculator/finallaborcalculator.component';

describe('FinallaborComponent', () => {
  let component: FinallaborComponent;
  let fixture: ComponentFixture<FinallaborComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ FinallaborComponent, MockComponent(FinallaborcalculatorComponent) ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinallaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on onLaborChanged', () => {
    let laborSpy = jest.spyOn(component.laborChanged, 'emit');
    component.onLaborChanged(null);
    expect(laborSpy).toHaveBeenCalledWith(null);
  });
});
