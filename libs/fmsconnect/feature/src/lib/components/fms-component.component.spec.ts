
import { TestBed } from '@angular/core/testing';
import { FmsComponent } from './fms-component.component';
import { FmsEnvironmentsConfig } from '../config/fms-environments.config';
import { ActivatedRoute , Params } from '@angular/router';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';

describe('FmsComponent', () => {
    const fmsEnvironmentConfig: FmsEnvironmentsConfig = {
        fmsConnectEnvironment: 'stage',
    };
    let fmsconnectFacade:Partial<FmsconnectFacade>;

  beforeEach(() => {
        fmsconnectFacade = {
            selectTokenConfig$: of({accessToken:'testToken',refreshToken:''}),
            selectExplorerConfig$: of({projectId:'test Project',folderId:''})
        }

        TestBed.configureTestingModule({
        declarations: [FmsComponent],
        providers: [
            {
                provide: ActivatedRoute,
                useFactory: () =>
                  MockService(ActivatedRoute, {
                    queryParams: of({accesstoken: '', projectid: ''}),
                  }),
            },
            { 
                provide: FmsEnvironmentsConfig, 
                useFactory: () => fmsEnvironmentConfig 
            },
            {
                provide: FmsconnectFacade,
                useFactory: () => fmsconnectFacade
            }
        ],
        }).compileComponents();
    });

    it('should create', () => {
        const config = TestBed.inject(FmsEnvironmentsConfig);
        config.fmsConnectEnvironment = 'stage';

        const fixture = TestBed.createComponent(FmsComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });

    it('should open a new window if fms event is file.selected', () => {
        const fixture = TestBed.createComponent(FmsComponent);
        const component = fixture.componentInstance;
        const openSpy = spyOn(window,'open');
        fixture.detectChanges();

        component.eventHandler({action: 'file.selected', data: [{link: 'testUrl'}]});

        expect(openSpy).toHaveBeenCalledWith('testUrl','_blank');
    });

    [null, undefined, {}, { data: undefined }, { data: { action: 'TEST_EVENT' } }].forEach((event) => {
        it('should not open a new window if fms event is not file.selected',()=>{
            const fixture = TestBed.createComponent(FmsComponent);
            const component = fixture.componentInstance;
            const openSpy = spyOn(window,'open');
            fixture.detectChanges();

            component.eventHandler({action: '', data: [{link: ''}]});

            expect(openSpy).not.toHaveBeenCalledWith();
        });
    });
});