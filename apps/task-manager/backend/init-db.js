
const pool = require('./db')

async function initDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        completed BOOLEAN DEFAULT FALSE
      )
    `)

    console.log('Tasks table created successfully!')
  } catch (error) {
    console.error('Database initialization failed:', error)
  } finally {
    await pool.end()
  }
}

initDatabase()
