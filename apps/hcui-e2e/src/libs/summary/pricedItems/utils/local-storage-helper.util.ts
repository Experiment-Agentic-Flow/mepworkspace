export function deleteLocalStorageGridUserStateKey() {
    for (let keyIndex = 0; keyIndex < localStorage.length; keyIndex++) {
        const key = localStorage.getItem(localStorage.key(keyIndex));
        if (key.includes('priced-items-grid-user-state')){
            localStorage.removeItem(key);
        }
    }
}
