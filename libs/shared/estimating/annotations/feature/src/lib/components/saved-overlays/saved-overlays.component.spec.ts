import { SimpleChange } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { AdderElevationPaneComponent } from './adder-elevation-pane.component';

describe('AdderElevationPaneComponent', () => {
  let component: AdderElevationPaneComponent;
  let fixture: ComponentFixture<AdderElevationPaneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule,
        ReactiveFormsModule,
        DxTooltipModule,
        DxTemplateModule,
        DxNumberBoxModule,
      ],
      declarations: [AdderElevationPaneComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdderElevationPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

 
});
