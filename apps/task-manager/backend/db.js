
const { Pool } = require('pg')
require('dotenv').config({ path: '../../../.env' })

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: 5432,
  user: 'taskmanager',
  password: process.env.TASK_MANAGER_DB_PASSWORD,
  database: 'taskmanager'
})

module.exports = pool
