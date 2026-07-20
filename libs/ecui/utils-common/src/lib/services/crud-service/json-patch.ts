export interface JsonPatchItem {
  op: string;
  path: string;
  value?: any;
  from?: string;
}

// Use other if better. See http://jsonpatch.com/ for ref
export class JsonPatch {
  items: JsonPatchItem[] = [];

  add(path: string, value: any) {
    this.checkPath(path);
    this.items.push({ op: 'add', path: this.checkPath(path), value: value });
  }

  // Callers make sure unique path
  replace(path: string, value: any) {
    this.items.push({ op: 'replace', path: this.checkPath(path), value: value });
  }

  remove(path: string) {
    this.items.push({ op: 'remove', path: this.checkPath(path) });
  }

  move(toPath: string, fromPath: string) {
    this.items.push({ op: 'move', from: this.checkPath(fromPath), path: this.checkPath(toPath) });
  }

  // TODO: More ops when needed

  getReplacePatchItemByFieldName(fieldName: string) {
    return this.items.find((item) => item.op === 'replace' && item.path == '/' + fieldName);
  }

  private checkPath(path: string): string {
    // allow dotted paths, convert to dots to slash
    path = path.replace(/\./g, '/');

    if (!path.startsWith('/')) {
      path = '/' + path;
    }

    return path;
  }
}
