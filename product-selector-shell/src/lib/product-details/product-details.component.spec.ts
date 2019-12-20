/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductDetailsComponent } from './product-details.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { TranslocoTestingModule } from '@ngneat/transloco';
import {
  ControlType,
  ConnectionType
} from '@contentselectorworkspacenew/ps/util';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { using } from 'jasmine-test-cases';
import { PropertyPipe } from './product-property.pipe';
import { provideMockStore } from '@ngrx/store/testing';

const initialState = {
  Products: {
    products: [],
    selectedProduct: null
  },
  Error: {
    error: null
  }
};

describe('ProductDetailsComponent', () => {
  let component: ProductDetailsComponent;
  let fixture: ComponentFixture<ProductDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductDetailsComponent, PropertyPipe],
      imports: [
        HttpClientTestingModule,
        SharedDevextremeTestDoublesModule,
        TranslocoTestingModule,
      ],
      providers: [provideMockStore({ initialState })]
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

  using
    .cases(
      [ConnectionType.Flange, 'Flange'],
      [ConnectionType.InsideGroove, 'InsideGroove'],
      [ConnectionType.Neutral, 'Neutral'],
      [ConnectionType.Socket, 'Socket'],
      [ConnectionType.Weld, 'Weld'],
      [ConnectionType.Undefined, 'Undefined']
    )
    .it(
      'get connection type',
      (connectionType: ConnectionType, connectionTypeExpectedValue: string) => {
        const connectionTypeResult = component.getConnectionType(
          connectionType
        );

        expect(connectionTypeResult).toBe(connectionTypeExpectedValue);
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
