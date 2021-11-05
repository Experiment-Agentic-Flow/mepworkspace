import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { PriceSettingsComponent } from './price-settings.component';
import { By } from '@angular/platform-browser';

describe('PriceSettingsComponent', () => {
  let component: PriceSettingsComponent;
  let fixture: ComponentFixture<PriceSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [TranslocoTestingModule,  ],
        declarations: [PriceSettingsComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a translated title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('distributorPricing.priceSettings.priceSettings', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#priceSettingsTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });
});
