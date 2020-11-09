import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { HangersPrepareConfig } from './hangers-prepare-config';

@Injectable()
export class HangersPrepareResolver implements Resolve<HangersPrepareConfig> {

    constructor(private configurator: HangersPrepareConfig) { }

    resolve(): HangersPrepareConfig {
        return this.configurator;
    }
}
