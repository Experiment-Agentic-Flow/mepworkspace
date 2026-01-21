import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ModelDataSetPopupComponent } from './model-data-set-popup.component';

describe('ModelDataSetPopupComponent', () => {
  let component: ModelDataSetPopupComponent;
  let fixture: ComponentFixture<ModelDataSetPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ModelDataSetPopupComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModelDataSetPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit setModelDataSet with true', () => {
    const setModelDataSetSpy = jest.spyOn(component.setModelDataSet, 'emit');
    component.setModelDataSetChoice(true);
    expect(setModelDataSetSpy).toHaveBeenCalledWith(true);
  });

  it('should emit setModelDataSet with false', () => {
    const setModelDataSetSpy = jest.spyOn(component.setModelDataSet, 'emit');
    component.setModelDataSetChoice(false);
    expect(setModelDataSetSpy).toHaveBeenCalledWith(false);
  });
});
