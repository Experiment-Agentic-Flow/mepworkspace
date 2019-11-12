/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductDetailsComponent } from './product-details.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DxTabPanelModule } from 'devextreme-angular';
import { of } from 'rxjs/internal/observable/of';
import { Store, StoreModule } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { ControlType } from '@contentselectorworkspacenew/ps/util';
import { using } from 'jasmine-test-cases';
import { PropertyPipe } from './product-property.pipe';

const storeMock = {
  pipe() {
    return of({
      products: [],
      selectedProduct: null,
      error: null
    });
  },
  dispatch() {}
};

describe('ProductDetailsComponent', () => {
  let component: ProductDetailsComponent;
  let fixture: ComponentFixture<ProductDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductDetailsComponent, PropertyPipe],
      imports: [
        HttpClientTestingModule,
        DxTabPanelModule,
        TranslateModule.forRoot({}),
        StoreModule.forRoot({})
      ],
      providers: [
        {
          provide: Store,
          useValue: storeMock
        }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      [ControlType.None, 'None'],
      [ControlType.Gearbox, 'Gearbox'],
      [ControlType.Handle, 'Handle'],
      [ControlType.Wheel, 'Wheel'],
      [ControlType.Unknown, 'Unknown']
    )
    .it(
      'get control type',
      (controlType: ControlType, controlTypeExpectedValue: string) => {
        const controlTyperesult = component.getControlType(controlType);

        expect(controlTyperesult).toBe(controlTypeExpectedValue);
      }
    );

  it('view 3D', () => {
    component.showImage = true;
    component.view3D();
    expect(component.showImage).toBe(false);
  });

  it('view Image', () => {
    component.showImage = false;
    component.viewImage();
    expect(component.showImage).toBe(true);
  });
});
