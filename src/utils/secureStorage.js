class SecureStorage {
  constructor(storageType = 'localStorage') {
    this.storage = storageType === 'sessionStorage' ? sessionStorage : localStorage;
    this.prefix = 'ibias_';
  }

  /**
   * Set an item in storage with optional encryption
   * @param {string} key - The key to store the value under
   * @param {any} value - The value to store
   * @param {boolean} secure - Whether to encrypt the value
   */
  setItem(key, value, secure = false) {
    try {
      const prefixedKey = this.prefix + key;
      const serializedValue = JSON.stringify(value);
      
      // In a real implementation, we would encrypt sensitive data here
      // For now, we'll just add a simple marker to indicate it should be encrypted
      const storedValue = secure ? `__secure__${serializedValue}` : serializedValue;
      
      this.storage.setItem(prefixedKey, storedValue);
      return true;
    } catch (error) {
      console.error('Error storing data:', error);
      return false;
    }
  }

  /**
   * Get an item from storage and decrypt if necessary
   * @param {string} key - The key to retrieve
   * @returns {any} The stored value or null if not found
   */
  getItem(key) {
    try {
      const prefixedKey = this.prefix + key;
      const storedValue = this.storage.getItem(prefixedKey);
      
      if (!storedValue) return null;
      
      // Handle encrypted values
      if (storedValue.startsWith('__secure__')) {
        // In a real implementation, we would decrypt the data here
        const serializedValue = storedValue.replace('__secure__', '');
        return JSON.parse(serializedValue);
      }
      
      return JSON.parse(storedValue);
    } catch (error) {
      console.error('Error retrieving data:', error);
      return null;
    }
  }

  /**
   * Remove an item from storage
   * @param {string} key - The key to remove
   */
  removeItem(key) {
    try {
      const prefixedKey = this.prefix + key;
      this.storage.removeItem(prefixedKey);
      return true;
    } catch (error) {
      console.error('Error removing data:', error);
      return false;
    }
  }

  /**
   * Clear all items with the app prefix
   */
  clear() {
    try {
      const keysToRemove = [];
      
      // Find all keys with our prefix
      for (let i = 0; i < this.storage.length; i++) {
        const key = this.storage.key(i);
        if (key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      
      // Remove all matching keys
      keysToRemove.forEach(key => this.storage.removeItem(key));
      
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }

  /**
   * Get all items with the app prefix
   * @returns {Object} All stored items
   */
  getAllItems() {
    try {
      const items = {};
      
      for (let i = 0; i < this.storage.length; i++) {
        const key = this.storage.key(i);
        if (key.startsWith(this.prefix)) {
          const itemKey = key.replace(this.prefix, '');
          items[itemKey] = this.getItem(itemKey);
        }
      }
      
      return items;
    } catch (error) {
      console.error('Error getting all items:', error);
      return {};
    }
  }
}

export default new SecureStorage();