import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { HvacTakeoffSectionsComponent } from './hvac-takeoff-sections.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HvacTakeoffDimensionsComponent } from '../hvac-takeoff-dimensions/hvac-takeoff-dimensions.component';
import { MockComponent } from 'ng-mocks';
import { HvacTakeoffDetailComponent } from '../hvac-takeoff-detail/hvac-takeoff-detail.component';
import { FormGroup } from '@angular/forms';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';

describe('HvacTakeoffToolbarComponent', () => {
  let component: HvacTakeoffSectionsComponent;
  let fixture: ComponentFixture<HvacTakeoffSectionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        DxToolbarModule,
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,

      ],
      declarations: [ 
        HvacTakeoffSectionsComponent,
        MockComponent(HvacTakeoffDimensionsComponent),
        MockComponent(HvacTakeoffDetailComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('HvacTakeoffDimensionsComponent', () => {
    it('should set is required to true', () => {
      fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dimensionsComponent = fixture.debugElement
        .query(By.directive(HvacTakeoffDimensionsComponent))
        .injector.get(HvacTakeoffDimensionsComponent);

      expect(dimensionsComponent.isRequired).toBe(true);
    });

    it('should be shown when the activeToolbarOption is dimensions', () => {
      fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      component = fixture.componentInstance;
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions
      fixture.detectChanges();

      const dimensionsComponent = fixture.debugElement
      .query(By.css('#hvacTakeoffDimensionsContainer')).nativeElement;

      expect(dimensionsComponent.hidden).toEqual(false);
    });

    it('should not be shown when the activeToolbarOption is not dimensions', () => {
      fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      component = fixture.componentInstance;
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Takeoff
      fixture.detectChanges();

      const dimensionsComponent = fixture.debugElement
      .query(By.css('#hvacTakeoffDimensionsContainer')).nativeElement;

      expect(dimensionsComponent.hidden).toEqual(true);
    });
  });

  describe('HvacTakeoffDetailComponent', () => {
    it('should set is required to true', () => {

      fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      fixture.detectChanges();

      const detailsComponent = fixture.debugElement
        .query(By.directive(HvacTakeoffDetailComponent))
        .injector.get(HvacTakeoffDetailComponent);

      expect(detailsComponent.takeoffForm).toBe(component.takeoffForm);
    });

    it('should be shown when the activeToolbarOption is takeoff', () => {
      fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      component = fixture.componentInstance;
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Takeoff
      fixture.detectChanges();

      const takeoffComponent = fixture.debugElement
      .query(By.css('#hvacTakeoffContainer')).nativeElement;

      expect(takeoffComponent.hidden).toEqual(false);
    });

    it('should not be shown when the activeToolbarOption is not takeoff', () => {
      fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      component = fixture.componentInstance;
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions
      fixture.detectChanges();

      const takeoffComponent = fixture.debugElement
      .query(By.css('#hvacTakeoffContainer')).nativeElement;

      expect(takeoffComponent.hidden).toEqual(true);
    });
  });

  describe('get toolbarOptions', () => {
    it('should return the HvacTakeoffToolbarOptions enumerator', async () => {
      const fixture = TestBed.createComponent(HvacTakeoffSectionsComponent);
      const component = fixture.componentInstance;
      const value = component.toolbarOptions;

      expect(typeof value).toBe(typeof HvacTakeoffToolbarOptions);
    });
  });
});