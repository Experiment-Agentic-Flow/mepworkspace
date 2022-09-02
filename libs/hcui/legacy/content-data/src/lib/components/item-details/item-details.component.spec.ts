import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemDetailsComponent } from './item-details.component';
import { DevExtremeModule } from 'devextreme-angular';
import { BusyDirective } from '@hcworkspace/shared/legacy/utils-common';
import { ContentDataService } from '../../services/content-data.service';
import { of } from 'rxjs';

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

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DevExtremeModule],
        declarations: [ItemDetailsComponent, BusyDirective],
        providers: [{ provide: ContentDataService, useFactory: () => contentDataServiceStub }],
      }).compileComponents();
    })
  );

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
