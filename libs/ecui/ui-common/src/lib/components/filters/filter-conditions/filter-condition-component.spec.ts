import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TestHelper } from '../../../test-helper';
import { BetweenCondition, NoneCondition } from './filter-conditions';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FilterConditionComponent } from "./filter-condition-component";

describe('FilterConditionComponent', () => {
    let component: FilterConditionComponent;
    let fixture: ComponentFixture<FilterConditionComponent>;

    beforeEach(async() => {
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
        // Let each case to detect changes since some need more set up
      });

    describe('component creation', () => {
      it('should create', () => { // COVERAGE_ONLY
        component.condition = new NoneCondition();
        fixture.detectChanges();
        expect(component).toBeDefined();
      });
    });

    describe('condition', () => {
      it('should work with IsBetween', () => {
        component.condition = new BetweenCondition();
        component.condition.input1 = 0;
        component.condition.input2 = 2;

        fixture.detectChanges();
        expect(component).toBeDefined();

        const helper = new TestHelper(fixture.debugElement);
        expect(helper.mustHaveIds(["fc-input1", "and", "fc-input2"])).toEqual([]);
      });
    });
});
