import { inject, TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
    const menuDefinitionStub = {
        jobs() {
            return <any>{ id: 'menuJobs' };
        },
        settings() {
            return <any>{ id: 'menuSettings' };
        },
    };
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                MenuHomeConfig,
                { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
            ],
        });
    });

    it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
        expect(service).toBeTruthy();
    }));

    it('should get the home menu with Jobs', () => {
        const subject = TestBed.inject(MenuHomeConfig);
        const emissions = [];
        const menuOptions = subject.getMenuItems();
        menuOptions.subscribe((v) => {
            emissions.push(v);
        });

        expect(emissions[0].menuTop.length).toEqual(1);
        expect(emissions[0].menuTop[0].id).toEqual('menuJobs');
    });

    it('should get the home menu with settings', () => {
        const subject = TestBed.inject(MenuHomeConfig);
        const emissions = [];
        const menuOptions = subject.getMenuItems();
        menuOptions.subscribe((v) => {
            emissions.push(v);
        });

        expect(emissions[0].menuBottom.length).toEqual(1);
        expect(emissions[0].menuBottom[0].id).toEqual('menuSettings');
    });
});
