import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { MeasureTypeComponent } from './measure-type.component';
import { Component, Directive, Input } from '@angular/core';

@Directive({ selector: '[value]' })
class ValueStubDirective {
  @Input() value;
}

@Directive({ selector: '[disabled]' })
class DisabledStubDirective {
  @Input() disabled;
}

@Directive({ selector: '[ngModel]' })
class NgModelStubDirective {
  @Input() ngModel;
}

@Component({selector: '[ng-option]', template: ''})
class NgOptionStubComponent{
  @Input() value;
}

describe('MeasureTypeComponent', () => {
  let component: MeasureTypeComponent;
  let fixture: ComponentFixture<MeasureTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MeasureTypeComponent,
        MockComponent(NgSelectComponent),
        ValueStubDirective,
        NgOptionStubComponent,
        NgModelStubDirective,
        DisabledStubDirective],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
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

  it('should provide count and length types for selection', () => {
    expect(component.types.map(type => type.value)).toEqual([ItemMeasureType.Count, ItemMeasureType.Length]);
  });

  it('should default the selected measure type to count when none is provided', () => {
    component.selectedMeasureType = null;

    component.ngOnInit();

    expect(component.selectedMeasureType).toBe(ItemMeasureType.Count);
  });

  it('should emit measureTypeChanged when a measure type is selected', () => {
    const measureSpy = spyOn(component.measureTypeChanged, 'emit');

    const select = fixture.debugElement.query(By.css('#measureTypeSelect')).componentInstance as NgSelectComponent;
    select.changeEvent.emit(ItemMeasureType.Count);
    fixture.detectChanges();

    expect(measureSpy).toHaveBeenCalledWith(ItemMeasureType.Count);
  });

  it('types should contain count and length', () => {
    component.ngOnInit();
    expect(component.types[0].value).toEqual('count');
    expect(component.types[1].value).toEqual('length');
  });
});
