import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TestHelper } from '../../../test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FilterConditionComponent } from "./filter-condition-component";
import { NoneCondition } from './none-condition';
import { BetweenCondition } from './between-condition';
import { ContainCondition } from './contain-condition';

describe('FilterConditionComponent', () => {
  let component: FilterConditionComponent;
  let fixture: ComponentFixture<FilterConditionComponent>;

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        FilterConditionComponent,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterConditionComponent);
    component = fixture.componentInstance;
    component.id = 'fc';
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      component.condition = new NoneCondition();
      fixture.detectChanges();
      expect(component).toBeDefined();
    });
  });

  describe('condition rendering', () => {
    it('should render both inputs and "and" separator when BetweenCondition is set', async () => {
      const condition = new BetweenCondition();
      condition.input1 = 0;
      condition.input2 = 2;
      component.condition = condition;

      fixture.detectChanges();
      await fixture.whenStable();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['fc-input1', 'and', 'fc-input2'])).toEqual([]);
      const input1 = helper.getById<HTMLInputElement>('fc-input1');
      const input2 = helper.getById<HTMLInputElement>('fc-input2');
      expect(input1.value).toBe('0');
      expect(input2.value).toBe('2');
    });

    it('should not render any inputs when NoneCondition is set', () => {
      component.condition = new NoneCondition();

      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.cantHaveIds(['fc-input1', 'and', 'fc-input2'])).toEqual([]);
    });

    it('should render only input1 and no "and" separator when single-input condition is set', async () => {
      const condition = new ContainCondition();
      condition.input1 = 'test';
      component.condition = condition;

      fixture.detectChanges();
      await fixture.whenStable();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['fc-input1'])).toEqual([]);
      expect(helper.cantHaveIds(['and', 'fc-input2'])).toEqual([]);
      const input1 = helper.getById<HTMLInputElement>('fc-input1');
      expect(input1.value).toBe('test');
    });

    it('should retain condition input values and reflect them in the DOM when BetweenCondition inputs are assigned', async () => {
      const condition = new BetweenCondition();
      condition.input1 = 5;
      condition.input2 = 10;
      component.condition = condition;

      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.condition.input1).toBe(5);
      expect(component.condition.input2).toBe(10);
      const helper = new TestHelper(fixture.debugElement);
      const input1 = helper.getById<HTMLInputElement>('fc-input1');
      const input2 = helper.getById<HTMLInputElement>('fc-input2');
      expect(input1.value).toBe('5');
      expect(input2.value).toBe('10');
    });
  });

  describe('inputChanged output', () => {
    it('should emit 1 when input1 change event fires', () => {
      const condition = new ContainCondition();
      condition.input1 = 'hello';
      component.condition = condition;
      fixture.detectChanges();

      const emitted: number[] = [];
      component.inputChanged.subscribe((v: number) => emitted.push(v));

      const helper = new TestHelper(fixture.debugElement);
      const input1 = helper.getById<HTMLInputElement>('fc-input1');
      input1.dispatchEvent(new Event('change'));

      expect(emitted).toEqual([1]);
      expect(component.condition).toBe(condition);
      expect(component.condition.input1).toBe('hello');
    });

    it('should emit 2 when input2 change event fires', () => {
      const condition = new BetweenCondition();
      condition.input1 = 1;
      condition.input2 = 5;
      component.condition = condition;
      fixture.detectChanges();

      const emitted: number[] = [];
      component.inputChanged.subscribe((v: number) => emitted.push(v));

      const helper = new TestHelper(fixture.debugElement);
      const input2 = helper.getById<HTMLInputElement>('fc-input2');
      input2.dispatchEvent(new Event('change'));

      expect(emitted).toEqual([2]);
      expect(component.condition).toBe(condition);
      expect(component.condition.input1).toBe(1);
      expect(component.condition.input2).toBe(5);
    });
  });

  describe('condition property', () => {
    it('should return the condition that was set when condition getter is called', () => {
      const noneCondition = new NoneCondition();
      component.condition = noneCondition;

      expect(component.condition).toBe(noneCondition);
    });

    it('should return the latest condition when condition is reassigned', () => {
      const noneCondition = new NoneCondition();
      component.condition = noneCondition;
      expect(component.condition).toBe(noneCondition);

      const betweenCondition = new BetweenCondition();
      betweenCondition.input1 = 3;
      betweenCondition.input2 = 7;
      component.condition = betweenCondition;

      expect(component.condition).toBe(betweenCondition);
      expect(component.condition).not.toBe(noneCondition);
      expect(component.condition.input1).toBe(3);
      expect(component.condition.input2).toBe(7);
    });
  });
});
