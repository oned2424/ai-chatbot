import clientPromise from './mongodb';

/**
 * Setup MongoDB indexes for optimal performance and automatic cleanup
 *
 * This script should be run once during initial setup or deployment
 */
export async function setupMongoDBIndexes() {
  try {
    const client = await clientPromise;
    const db = client.db('chatbot');
    const sessions = db.collection('sessions');

    console.log('Setting up MongoDB indexes...');

    // 1. Unique index on sessionId for fast lookups
    await sessions.createIndex(
      { sessionId: 1 },
      {
        unique: true,
        name: 'sessionId_unique',
      }
    );
    console.log('✓ Created unique index on sessionId');

    // 2. Index on updatedAt for sorting and queries
    await sessions.createIndex(
      { updatedAt: 1 },
      { name: 'updatedAt_index' }
    );
    console.log('✓ Created index on updatedAt');

    // 3. TTL index on createdAt - automatically delete sessions after 30 days
    await sessions.createIndex(
      { createdAt: 1 },
      {
        expireAfterSeconds: 2592000, // 30 days in seconds
        name: 'createdAt_ttl',
      }
    );
    console.log('✓ Created TTL index on createdAt (30 days expiry)');

    console.log('MongoDB indexes setup completed successfully!');

    // List all indexes
    const indexes = await sessions.indexes();
    console.log('\nCurrent indexes:');
    indexes.forEach((index) => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    return { success: true };
  } catch (error) {
    console.error('Error setting up MongoDB indexes:', error);
    return { success: false, error };
  }
}

/**
 * Check if indexes are properly set up
 */
export async function checkMongoDBIndexes() {
  try {
    const client = await clientPromise;
    const db = client.db('chatbot');
    const sessions = db.collection('sessions');

    const indexes = await sessions.indexes();
    const indexNames = indexes.map(idx => idx.name);

    const requiredIndexes = ['sessionId_unique', 'updatedAt_index', 'createdAt_ttl'];
    const missingIndexes = requiredIndexes.filter(name => !indexNames.includes(name));

    if (missingIndexes.length === 0) {
      console.log('✓ All required MongoDB indexes are present');
      return { success: true, indexes: indexNames };
    } else {
      console.warn('⚠ Missing MongoDB indexes:', missingIndexes);
      return { success: false, missingIndexes };
    }
  } catch (error) {
    console.error('Error checking MongoDB indexes:', error);
    return { success: false, error };
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupMongoDBIndexes()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
