import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateComponent } from './estimate.component';
import { AddEstimateItemComponent } from '../add-estimate-item/add-estimate-item.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { StoreModule } from '@ngrx/store';
import { EstimateWbsItemContainerComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateClItemRowComponent } from '../add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { TakeoffItemsComponent } from '../add-estimate-item/takeoff-items/takeoff-items.component';


describe('EstimateComponent', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoModule,
        StoreModule.forRoot({}),
        TranslocoLocaleModule.init()
      ],
      declarations: [EstimateComponent,AddEstimateItemComponent,TakeoffItemsComponent,EstimateClItemRowComponent,EstimateWbsItemRowComponent,EstimateWbsItemContainerComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});