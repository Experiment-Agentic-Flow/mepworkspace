import { Stack } from 'stack-typescript';
class LRUItem {
    node;
    previous;
    next;
    constructor(node) {
        this.node = node;
        this.previous = null;
        this.next = null;
    }
}
// TODO: join LRU caches of different plugins to maintain single maxSize
export class LruManager {
    elements;
    numTiles;
    limit;
    first;
    last;
    items;
    get size() {
        return this.elements;
    }
    get numberOfTiles() {
        return this.numTiles;
    }
    get tileLimit() {
        return this.limit;
    }
    set tileLimit(value) {
        this.limit = value;
    }
    constructor(limit) {
        // the least recently used item
        this.first = null;
        // the most recently used item
        this.last = null;
        // a list of all items in the lru list
        this.items = new Map();
        this.elements = 0;
        this.numTiles = 0;
        this.limit = limit < 100 ? 100 : limit;
    }
    touch(node) {
        if (!node.loaded) {
            return;
        }
        let item = null;
        if (this.items.has(node.name) === false) {
            // add to list
            item = new LRUItem(node);
            item.previous = this.last;
            this.last = item;
            if (item.previous != null) {
                item.previous.next = item;
            }
            this.items.set(node.name, item);
            // this.items[node.name] = item;
            this.elements++;
            const hasIt = this.items.has(node.name);
            if (this.first == null) {
                this.first = item;
            }
            this.numTiles++;
        }
        else {
            // update list
            item = this.items.get(node.name);
            // item = this.items[node.name];
            if (item) {
                if (item.previous == null) {
                    // handle touch on first element
                    if (item?.next != null) {
                        this.first = item.next;
                        this.first.previous = null;
                        item.previous = this.last;
                        item.next = null;
                        this.last = item;
                        //item.previous.next = item;
                    }
                }
                else if (item.next == null) {
                    // handle touch on last element
                }
                else {
                    // handle touch on any other element
                    item.previous.next = item.next;
                    item.next.previous = item.previous;
                    item.previous = this.last;
                    item.next = null;
                    this.last = item;
                    if (item.previous != null) {
                        item.previous.next = item;
                    }
                }
            }
        }
    }
    freeMemory() {
        if (this.elements <= 1) {
            return;
        }
        while (this.numTiles > this.limit) {
            const element = this.first;
            if (element) {
                const node = element.node;
                this.disposeDescendants(node);
            }
        }
    }
    disposeDescendants(node) {
        const stack = new Stack();
        stack.push(node);
        while (stack.length > 0) {
            const current = stack.pop();
            current.unload();
            this.remove(current);
            current.children.forEach((child) => {
                if (child != null && child.loaded) {
                    stack.push(child);
                }
            });
        }
    }
    remove(node) {
        if (this.items.has(node.name)) {
            const lruItem = this.items.get(node.name);
            if (this.elements === 1) {
                this.first = null;
                this.last = null;
            }
            else if (lruItem) {
                if (lruItem.previous == null) {
                    this.first = lruItem.next;
                    if (this.first) {
                        this.first.previous = null;
                    }
                }
                if (lruItem.next == null) {
                    this.last = lruItem.previous;
                    if (this.last) {
                        this.last.next = null;
                    }
                }
                if (lruItem.previous != null && lruItem.next != null) {
                    lruItem.previous.next = lruItem.next;
                    lruItem.next.previous = lruItem.previous;
                }
            }
            this.items.delete(node.name);
            this.elements--;
            this.numTiles--;
        }
        else {
            console.log('Tried to remove node: ' + node.name + ' but it was not present in the LRU list');
        }
    }
}
//# sourceMappingURL=LruManager.js.map