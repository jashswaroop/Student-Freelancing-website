/**
 * In-memory database for MVP development
 * This provides a simple storage solution that mimics MongoDB functionality
 * but stores data in memory for rapid development and testing
 */

class MemoryDB {
  constructor() {
    this.collections = {};
    this.idCounter = {};
    console.log('In-memory database initialized');
  }

  // Initialize a collection if it doesn't exist
  initCollection(collectionName) {
    if (!this.collections[collectionName]) {
      this.collections[collectionName] = [];
      this.idCounter[collectionName] = 1;
    }
    return this.collections[collectionName];
  }

  // Create a document in a collection
  async create(collectionName, document) {
    const collection = this.initCollection(collectionName);
    const id = this.idCounter[collectionName]++;
    const newDoc = { 
      _id: id.toString(), 
      ...document,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    collection.push(newDoc);
    return newDoc;
  }

  // Find documents in a collection
  async find(collectionName, query = {}) {
    const collection = this.initCollection(collectionName);
    return this.filterDocuments(collection, query);
  }

  // Find one document in a collection
  async findOne(collectionName, query = {}) {
    const collection = this.initCollection(collectionName);
    const results = this.filterDocuments(collection, query);
    return results.length > 0 ? results[0] : null;
  }

  // Find document by ID
  async findById(collectionName, id) {
    const collection = this.initCollection(collectionName);
    return collection.find(doc => doc._id === id) || null;
  }

  // Update a document
  async findByIdAndUpdate(collectionName, id, update) {
    const collection = this.initCollection(collectionName);
    const index = collection.findIndex(doc => doc._id === id);
    
    if (index === -1) return null;
    
    // Apply updates
    const updatedDoc = { 
      ...collection[index], 
      ...update,
      updatedAt: new Date() 
    };
    
    collection[index] = updatedDoc;
    return updatedDoc;
  }

  // Delete a document
  async findByIdAndDelete(collectionName, id) {
    const collection = this.initCollection(collectionName);
    const index = collection.findIndex(doc => doc._id === id);
    
    if (index === -1) return null;
    
    const deletedDoc = collection[index];
    collection.splice(index, 1);
    return deletedDoc;
  }

  // Helper method to filter documents based on query
  filterDocuments(collection, query) {
    if (Object.keys(query).length === 0) {
      return [...collection]; // Return a copy of all documents
    }

    return collection.filter(doc => {
      return Object.entries(query).every(([key, value]) => {
        // Handle special query operators
        if (key === '_id' && typeof value === 'string') {
          return doc._id === value;
        }
        
        // Simple equality check for now
        return doc[key] === value;
      });
    });
  }

  // Clear all data (for testing)
  clearAll() {
    this.collections = {};
    this.idCounter = {};
    console.log('In-memory database cleared');
  }
}

// Create a singleton instance
const memoryDb = new MemoryDB();

module.exports = memoryDb;