import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { QuotesAndOrdersActionsCellTemplateComponent } from './quotes-and-orders-actions-cell-template.component';

describe('QuotesAndOrdersActionsCellTemplateComponent', () => {
  let component: QuotesAndOrdersActionsCellTemplateComponent;
  let fixture: ComponentFixture<QuotesAndOrdersActionsCellTemplateComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuotesAndOrdersActionsCellTemplateComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all');
    });
  });

  describe('onItemClick', () => {
    it(`should call onItemClick method`, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onItemClickSpy = spyOn(component, 'onItemClick').and.callThrough();
      component.onItemClick();
      expect(onItemClickSpy).toHaveBeenCalled();
    });
  });
});
