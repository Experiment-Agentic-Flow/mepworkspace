import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { MeasureTypeComponent } from './measure-type.component';

describe('MeasureTypeComponent', () => {
  let component: MeasureTypeComponent;
  let fixture: ComponentFixture<MeasureTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MeasureTypeComponent],
      imports: [TranslocoTestingModule]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MeasureTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default selectedMeasureType to count if none is provided', () => {
    component.selectedMeasureType = null;

    component.ngOnInit();

    expect(component.selectedMeasureType).toBe('count');
  });
  
  it('should default selectedMeasureType to count provided value isnt available', () => {
    component.selectedMeasureType = 'test';

    component.ngOnInit();

    expect(component.selectedMeasureType).toBe('count');
  });

  it('should set selectedMeasureType to count if count provided', () => {
    component.selectedMeasureType = 'count';

    component.ngOnInit();

    expect(component.selectedMeasureType).toBe('count');
  });

  it('should set selectedMeasureType to length if length is provided', () => {
    component.selectedMeasureType = 'length';

    component.ngOnInit();

    expect(component.selectedMeasureType).toBe('length');
  });

  it('should emit measureTypeChanged when selectedMeasureType is set', () => {
    const measureSpy = spyOn(component.measureTypeChanged, 'emit');

    component.selectedMeasureType = 'count';

    expect(measureSpy).toHaveBeenCalledWith('count');
  });
});
