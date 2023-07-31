import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DevExtremeModule } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentDataService } from '../../services/content-data.service';
import { ItemDetailsComponent } from './item-details.component';

describe('ItemDetailsComponent', () => {
  let component: ItemDetailsComponent;
  let fixture: ComponentFixture<ItemDetailsComponent>;
  const contentDataServiceStub: ContentDataService = <any>{
    get showItemDetails$() {
      return;
    },
    get showDetailsSpinner$() {
      return;
    },
    get showNoItemDetails$() {
      return;
    },
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ItemDetailsComponent, MockDirective(SpinnerDirective)],
      providers: [{ provide: ContentDataService, useFactory: () => contentDataServiceStub }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set itemDetails Panel properties from contentDataService on init', () => {
    const service = TestBed.inject(ContentDataService);

    spyOnProperty(service, 'showItemDetails$').and.returnValue(of(false));
    spyOnProperty(service, 'showDetailsSpinner$').and.returnValue(of(false));
    spyOnProperty(service, 'showNoItemDetails$').and.returnValue(of(false));

    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isItemDetailsVisible$).toBeDefined();
    expect(component.showDetailsSpinner$).toBeDefined();
  });
});
