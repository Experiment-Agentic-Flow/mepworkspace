const dateFormat = require('dateformat');

export function generateUniqueName(name: string): string {
    return `${name}-${dateFormat(new Date(), "yyyymmddHHMMss").toString()}`;
}