import { async, TestBed } from '@angular/core/testing';

import { TakeoffGridSwissComponent } from './takeoff-grid-swiss.component';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { MockComponent } from 'ng-mocks';
import { TakeoffGridSwissConfig } from './takeoff-grid-swiss.config';
import { By } from '@angular/platform-browser';

describe('TakeoffGridSwissComponent', () => {
  beforeEach(async(() => {
    const gridConfig = {};

    TestBed.configureTestingModule({
      declarations: [TakeoffGridSwissComponent, MockComponent(MEPGridComponent)],
      providers: [{ provide: TakeoffGridSwissConfig, useFactory: () => gridConfig }]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffGridSwissComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should provide Swiss grid configuration to the grid', () => {
    const configService = TestBed.inject(TakeoffGridSwissConfig);
    configService.options = <any>{ currencySymbol: 'CHF' };

    const fixture = TestBed.createComponent(TakeoffGridSwissComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions).toEqual(<any>{ currencySymbol: 'CHF' });
  });
});
