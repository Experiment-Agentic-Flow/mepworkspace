import { Injectable } from '@angular/core';
import { Params } from '@angular/router';
import * as env from '../../../../../../apps/elementselector/src/environments/environment';

@Injectable()
export class UserConfig {
    static stringEmpty = '';
    static trimbleId = UserConfig.stringEmpty;
    static region = UserConfig.stringEmpty;
    static category = UserConfig.stringEmpty;
    static systemTypes: Array<string> = new Array<string>();
    static accessToken = UserConfig.stringEmpty;
    static language = UserConfig.stringEmpty;

    private static getParameterByName(name) {
        const match = RegExp(`[#&]${name}=([^&]*)`).exec(window.location.hash);
        return match && decodeURIComponent(match[1].replace(/\+/g, ' '));
    }


    static setParameters(params: Params) {
        this.accessToken = this.getParameterByName('access_token');
        this.category = (params['category'] ? params['category'] : UserConfig.stringEmpty).toUpperCase();
        this.region = params['region'] ? params['region'] : UserConfig.stringEmpty;

        this.language = params['language'] ? params['language'] : UserConfig.stringEmpty;

        this.trimbleId = params['trimble_id'] ? params['trimble_id'] : UserConfig.stringEmpty;
        this.systemTypes = params['system_types'] ? params['system_types'].split(',') : ['-'];
        // if (params['service_address']) {
        //     env.environment.baseUrl = params['service_address'];
    }
}