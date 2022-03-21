export const convertNestedJsonToFlat = data => {
    const result = {};
    function recurse(cur, prop) {
        if (Object(cur) !== cur) {
            result[prop] = cur;
        } else if (Array.isArray(cur)) {
            const l = cur.length;
            for (let i = 0; i < l; i++) recurse(cur[i], prop ? prop + '.' + i : '' + i);
            if (l === 0) result[prop] = [];
        } else {
            let isEmpty = true;
            // eslint-disable-next-line guard-for-in
            for (const p in cur) {
                isEmpty = false;
                recurse(cur[p], prop ? prop + '.' + p : p);
            }
            if (isEmpty) result[prop] = {};
        }
    }
    recurse(data, '');
    return result;
};

export const overrideJSON = (originalJSON, overrideValue) => {
    const flattenSource = convertNestedJsonToFlat(overrideValue);
    Object.keys(flattenSource).filter(key => !!key).forEach(key => {
        let p = originalJSON;
        const r = key.split('.').filter(k => !!k);
        for (let i = 0; i < r.length - 1; i++) {
            p = p[r[i]];
        }
        p[r[r.length - 1]] = flattenSource[key];
    });
};
