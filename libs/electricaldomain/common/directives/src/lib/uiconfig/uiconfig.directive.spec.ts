import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, ActivatedRouteSnapshot, RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DeviceComponent } from 'electricaldomain/common/components/device';
import { UiconfigDirective } from './uiconfig.directive';
import { UiConfigReaderService } from '../services/uiconfigreader.services';
import { LoadedUiConfig, UiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable, of } from 'rxjs';
import { TemplateRef, ViewContainerRef } from '@angular/core';

describe('UiconfigDirective', () => {
  let activatedRoute : ActivatedRoute = {
    snapshot: {
      queryParamMap: {
        has: function (name: string): boolean {
          return true;
        },
        get: function (name: string): string | null {
          return "cfg";
        },
        getAll: function (name: string): string[] {
          return ["cfg1","cfg2"];
        },
        keys: []
      },
      url: [],
      params: {},
      queryParams: {},
      fragment: null,
      data: {},
      outlet: '',
      component: null,
      routeConfig: null,
      title: undefined,
      root: new ActivatedRouteSnapshot,
      parent: null,
      firstChild: null,
      children: [],
      pathFromRoot: [],
      paramMap: {
        has: function (name: string): boolean {
          throw new Error('Function not implemented.');
        },
        get: function (name: string): string | null {
          throw new Error('Function not implemented.');
        },
        getAll: function (name: string): string[] {
          throw new Error('Function not implemented.');
        },
        keys: []
      }
    },
    outlet: '',
    component: null,
    title: of(),
    url: of(),
    params: of(),
    queryParams: of(),
    fragment: of(),
    data: of(),
    routeConfig: null,
    root: new ActivatedRoute,
    parent: null,
    firstChild: null,
    children: [],
    pathFromRoot: [],
    paramMap: of(),
    queryParamMap: of()
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceComponent,
        RouterModule.forRoot([]),
      ],
      providers: [UiConfigReaderService, {
        provide: ActivatedRoute,
        useValue: activatedRoute,
      },
      TemplateRef, ViewContainerRef]
    }).compileComponents();
})
  it('should create an instance', () => {
    const directive = new UiconfigDirective(TestBed.inject(ActivatedRoute), TestBed.inject(UiConfigReaderService),
  TestBed.inject(TemplateRef), TestBed.inject(ViewContainerRef));
    expect(directive).toBeTruthy();
  });
});
