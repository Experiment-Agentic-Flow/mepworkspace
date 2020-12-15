import { By } from '@angular/platform-browser';
import { TakeoffGridUkConfig } from './takeoff-grid-uk.config';
import { async, TestBed } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { MockComponent } from 'ng-mocks';

import { TakeoffGridUkComponent } from './takeoff-grid-uk.component';

describe('TakeoffGridUkComponent', () => {
  beforeEach(async(() => {
    const configService = {};

    TestBed.configureTestingModule({
      declarations: [TakeoffGridUkComponent, MockComponent(MEPGridComponent)],
      providers: [{ provide: TakeoffGridUkConfig, useFactory: () => configService }]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffGridUkComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should provide UK grid configuration to the grid', () => {
    const configService = TestBed.inject(TakeoffGridUkConfig);
    configService.options = <any>{ currencySymbol: '£' };

    const fixture = TestBed.createComponent(TakeoffGridUkComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: '£' });
  });
});
