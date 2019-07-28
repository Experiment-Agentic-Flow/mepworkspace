const dateFormat = require('dateformat');

export function generateUniqueName(name: string): string {
    return `${name}-${dateFormat(Date(), "ddmmyyyyHHmmss").toString()}`;
}