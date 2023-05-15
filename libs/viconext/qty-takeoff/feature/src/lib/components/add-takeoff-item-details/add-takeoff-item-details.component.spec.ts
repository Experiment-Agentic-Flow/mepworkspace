import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import {
  SliderPanelComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AddTakeoffItemDetailsComponent } from './add-takeoff-item-details.component';

describe('AddTakeoffItemDetailsComponent', () => {
  let component: AddTakeoffItemDetailsComponent;
  let fixture: ComponentFixture<AddTakeoffItemDetailsComponent>;

  beforeEach(async () => {
      await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        AddTakeoffItemDetailsComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Panel', () => {
    let sliderPanel: SliderPanelComponent;
    beforeEach(() => {
      sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent)).injector.get(SliderPanelComponent);
    });

    describe('Configuration', () => {
      it('should set the panel width', () => {
        expect(sliderPanel.panelWidth).toEqual('382');
      });

      it('should show the panel on the right', () => {
        expect(sliderPanel.slideDirection).toEqual('right');
      });

      it('should show the close button', () => {
        expect(sliderPanel.showCloseBtn).toBeTruthy();
      });

      it('should show a translated title', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('estimateTakeoffFeature.customItem.customItemTitle', undefined, 'en')
          .and.returnValue('translated-title');

        const fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        const panelTitle = fixture.debugElement.query(By.css('#customItemTitle')).nativeElement as HTMLHeadingElement;

        expect(panelTitle.textContent).toContain('translated-title');
      });
    });

  });
});
