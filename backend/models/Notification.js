const memoryDb = require('../config/memoryDb');

class Notification {
  static async create(notificationData) {
    const notification = {
      id: Date.now().toString(),
      ...notificationData,
      createdAt: new Date(),
      read: false
    };
    
    return memoryDb.getInstance().create('notifications', notification);
  }
  
  static async findById(id) {
    return memoryDb.getInstance().findById('notifications', id);
  }
  
  static async findOne(query) {
    return memoryDb.getInstance().findOne('notifications', query);
  }
  
  static async find(query) {
    return memoryDb.getInstance().find('notifications', query);
  }
  
  static async findByIdAndUpdate(id, update) {
    return memoryDb.getInstance().findByIdAndUpdate('notifications', id, update);
  }
  
  static async findByIdAndDelete(id) {
    return memoryDb.getInstance().findByIdAndDelete('notifications', id);
  }
  
  static async findByRecipient(recipientId) {
    return memoryDb.getInstance().find('notifications', { recipientId });
  }
  
  static async markAsRead(id) {
    return memoryDb.getInstance().findByIdAndUpdate('notifications', id, { read: true });
  }
  
  static async markAllAsRead(recipientId) {
    const notifications = await memoryDb.getInstance().find('notifications', { recipientId });
    
    for (const notification of notifications) {
      await memoryDb.getInstance().findByIdAndUpdate('notifications', notification.id, { read: true });
    }
    
    return { success: true };
  }
}

module.exports = Notification;