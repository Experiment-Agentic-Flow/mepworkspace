export function deleteLocalStorageGridUserStateKey() {
    for (let keyIndex = 0; keyIndex < localStorage.length; keyIndex++) {
        const key = localStorage.getItem(localStorage.key(keyIndex));
        if (key.includes('priced-items-grid-user-state')){
            localStorage.removeItem(key);
        }
    }
}

export function getEstimateIdFromLocalStorage() { 
    const requiredKey = localStorage.getItem(window.localStorage.key(5));
    console.log(requiredKey)
}
