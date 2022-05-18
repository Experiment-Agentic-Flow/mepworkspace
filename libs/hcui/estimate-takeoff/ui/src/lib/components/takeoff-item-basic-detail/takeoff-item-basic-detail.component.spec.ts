import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HtmlElementPositioner } from 'webgl-viewer/dist/esnext/HtmlElementPositioner';
import { TakeoffItemBasicDetailComponent } from './takeoff-item-basic-detail.component';

describe('TakeoffItemDetailsViewComponent', () => {
  let component: TakeoffItemBasicDetailComponent;
  let fixture: ComponentFixture<TakeoffItemBasicDetailComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [TakeoffItemBasicDetailComponent],
        providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemBasicDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initalise a default detail model', () => {
    expect(component.itemDetails).toBeDefined();
  });

  [
    { fieldId: '#itemDescription', key: 'description' },
    { fieldId: '#itemCatalogNumber', key: 'catalogNumber'},
    { fieldId: '#itemSize', key: 'size'},
  ].forEach((testCase) => {
    it(`should display a translated heading for field: ${testCase.fieldId}`, () => {
      const translocoService = TestBed.inject(TranslocoService);

      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs(`estimateTakeoff.takeoffItemBasicDetail.${testCase.key}`, undefined, 'en')
        .and.returnValue('translated-heading');

      fixture = TestBed.createComponent(TakeoffItemBasicDetailComponent);
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`${testCase.fieldId} .theme-input-label`))
        .nativeElement as HTMLElement;

      expect(fieldHeading.innerText).toEqual('translated-heading');
    });

    it(`should display the value for field: ${testCase.fieldId}`, () => {
      component.itemDetails = <any>{ [testCase.key]: 'item-value' };
      fixture.detectChanges();

      const fieldValue = fixture.debugElement.query(By.css(`${testCase.fieldId} .form-group-value`))
        .nativeElement as HTMLElement;

      expect(fieldValue.innerText).toEqual('item-value');
    });

    it(`should display dashes when there is no value for field: ${testCase.fieldId}`, () => {
      component.itemDetails = <any>{ [testCase.key]: '' };
      fixture.detectChanges();

      const fieldValue = fixture.debugElement.query(By.css('#itemDescription .form-group-value'))
        .nativeElement as HTMLElement;

      expect(fieldValue.innerText).toEqual('--');
    });
  });

  it(`should not display only item details when showJustItemDescription is true`, () => {
    fixture = TestBed.createComponent(TakeoffItemBasicDetailComponent);
    fixture.componentInstance.showJustItemDescription=true;
    fixture.detectChanges();

    const itemDetails = fixture.debugElement.query(By.css(`#itemDetails`));

    expect(itemDetails).toBeNull();
  });

  it(`should display item description when showJustItemDescription is true`, () => {
    fixture = TestBed.createComponent(TakeoffItemBasicDetailComponent);
    fixture.componentInstance.showJustItemDescription=true;
    fixture.detectChanges();

    const itemDescription = fixture.debugElement.query(By.css(`#itemDescription`));

    expect(itemDescription).toBeDefined();
  });

  it(`should display item details when showJustItemDescription is false`, () => {
    fixture = TestBed.createComponent(TakeoffItemBasicDetailComponent);
    fixture.detectChanges();
  
    const itemDetails = fixture.debugElement.query(By.css(`#itemDetails`));
    
    expect(itemDetails).toBeDefined();

  });

  it(`should display item description when showJustItemDescription is false`, () => {
    fixture = TestBed.createComponent(TakeoffItemBasicDetailComponent);
    fixture.detectChanges();
  
    const itemDescription = fixture.debugElement.query(By.css(`#itemDescription`));
    
    expect(itemDescription).toBeDefined();

  });
});
