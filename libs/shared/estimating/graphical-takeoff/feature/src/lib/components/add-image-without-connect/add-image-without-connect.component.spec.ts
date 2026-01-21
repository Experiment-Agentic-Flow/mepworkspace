import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LinkEstimateWithoutProjectComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { AddImageWithoutConnectComponent } from './add-image-without-connect.component';

describe('AddImageWithoutConnectComponent', () => {
  let component: AddImageWithoutConnectComponent;
  let fixture: ComponentFixture<AddImageWithoutConnectComponent>;
  let estimatesFacade: EstimatesFacade;

  beforeEach(async () => {
    estimatesFacade = MockService(EstimatesFacade, {
      isEstimateLinkedToProject$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        DxPopupTestDoubleComponent,
        MockComponent(LinkEstimateWithoutProjectComponent),
        AddImageWithoutConnectComponent,
      ],
      providers: [{ provide: EstimatesFacade, useValue: estimatesFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddImageWithoutConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have isOpen set to false by default', () => {
    expect(component.isOpen).toBeFalse();
  });

  it('should emit onClose event when onCancel is called', () => {
    jest.spyOn(component.close, 'emit').mockImplementation();

    component.onClose();

    expect(component.close.emit).toHaveBeenCalled();
  });
});
