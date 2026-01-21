import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FinalmaterialComponent } from './finalmaterial.component';
import { MockComponent } from 'ng-mocks';
import { FinalmaterialcalculatorComponent } from '../finalmaterialcalculator/finalmaterialcalculator.component';

describe('FinalmaterialComponent', () => {
  let component: FinalmaterialComponent;
  let fixture: ComponentFixture<FinalmaterialComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FinalmaterialComponent, MockComponent(FinalmaterialcalculatorComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FinalmaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on onMaterialChanged', () => {
    let materialSpy = jest.spyOn(component.materialChanged, 'emit');
    component.onMaterialChanged(null);
    expect(materialSpy).toHaveBeenCalledWith(null);
  });
});
