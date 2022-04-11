import { Checksum } from "../Helpers/Checksum";
export class PickerCache {
    constructor() {
        this.cache = new Map();
        this.checksum = new Checksum();
    }
    async execCached(screenPosition, models, complexity, command) {
        // lets wait for some time in case another pick with larger complexity will be requested, so we could share the result
        await this.sleep((2 - complexity) * 10);
        // do not use 'await' here, as it is important to return immediately if no result is cached
        let result = this._get(screenPosition, models, complexity);
        if (result instanceof Promise)
            return await result;
        if (result !== null)
            return result;
        this._reportProcessingStart(screenPosition, models, complexity);
        result = await command();
        this._reportProcessingEndAndStore(screenPosition, models, complexity, result);
        return result;
    }
    /**
     * returns null if no result was cached
     * returns undefined if cached result was empty
     */
    _get(screenPosition, models, complexity) {
        const cachedPick = this.getCompatibleCache(screenPosition, models, complexity);
        if (!cachedPick)
            return null;
        if (cachedPick.intersection !== null)
            return cachedPick.intersection;
        return new Promise(resolve => {
            if (!cachedPick.listeners)
                cachedPick.listeners = [];
            cachedPick.listeners.push(() => resolve(cachedPick.intersection));
        });
    }
    _reportProcessingStart(screenPosition, models, complexity) {
        const cachedPick = this.getCache(screenPosition, models, complexity);
        if (cachedPick)
            throw new Error("reportProcessingStart() is called multiple times");
        this.setCache(screenPosition, models, complexity, { intersection: null });
    }
    _reportProcessingEndAndStore(screenPosition, models, complexity, intersection) {
        const cachedPick = this.getCache(screenPosition, models, complexity);
        if (cachedPick.intersection !== null)
            throw new Error("reportProcessingEndAndStore() is called before reportProcessingStart(), or called multiple times");
        cachedPick.intersection = intersection;
        if (cachedPick.listeners)
            cachedPick.listeners.forEach(l => l());
    }
    clear() {
        for (const entry of this.cache)
            if (entry[1].intersection !== null)
                this.cache.delete(entry[0]);
    }
    getCompatibleCache(screenPosition, models, compatibility) {
        const checksum = this._toChecksum(screenPosition, models);
        // navigation picks can not be replaced by higher complexity cache
        if (compatibility === 0 /* NAVIGATION */)
            return this.cache.get(checksum + compatibility);
        // pick with larger complexity are reused for lower complexity pick requests
        for (let i = 2 /* SNAPPED */; i >= compatibility; i--) {
            const r = this.cache.get(checksum + i);
            if (r)
                return r;
        }
    }
    getCache(screenPosition, models, compatibility) {
        const checksum = this._toChecksum(screenPosition, models);
        return this.cache.get(checksum + compatibility);
    }
    setCache(screenPosition, models, compatibility, cachedPick) {
        this.cache.set(this._toChecksum(screenPosition, models) + compatibility, cachedPick);
    }
    _toChecksum(screenPosition, models) {
        this.checksum.clear().add(screenPosition.x).add(screenPosition.y);
        if (models) {
            if (models.length === 0)
                this.checksum.add("empty");
            for (const m of models)
                this.checksum.add(m.name);
        }
        return this.checksum.get();
    }
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
//# sourceMappingURL=PickerCache.js.map