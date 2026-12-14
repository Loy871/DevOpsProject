
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = '/api/tasks'
function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Get tasks from the database
  useEffect(() => {
    async function fetchTasks() {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Failed to fetch tasks')
        }

        const data = await response.json()
        setTasks(data)
      } catch (error) {
        console.error(error)
        setError('Could not load tasks. Is the backend running?')
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [])

  // Add a task
  async function addTask(e) {
    e.preventDefault()

    if (!newTask.trim()) return

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title: newTask })
      })

      if (!response.ok) {
        throw new Error('Failed to add task')
      }

      const task = await response.json()

      setTasks(previousTasks => [...previousTasks, task])
      setNewTask('')
      setError('')
    } catch (error) {
      console.error(error)
      setError('Could not add task.')
    }
  }

  // Toggle task completion
  async function toggleTask(id, completed) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ completed: !completed })
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }

      const updatedTask = await response.json()

      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === id ? updatedTask : task
        )
      )
    } catch (error) {
      console.error(error)
      setError('Could not update task.')
    }
  }

  // Delete a task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete task')
      }

      setTasks(previousTasks =>
        previousTasks.filter(task => task.id !== id)
      )
    } catch (error) {
      console.error(error)
      setError('Could not delete task.')
    }
  }

  return (
    <main className="container">
      <h1>My Task Manager</h1>
      <p>Keep track of your daily tasks.</p>

      <form onSubmit={addTask}>
        <input
          type="text"
          placeholder="Enter a new task..."
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
        />

        <button type="submit">Add task</button>
      </form>

      {error && <p>{error}</p>}

      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <ul>
          {tasks.map(task => (
            <li key={task.id}>
              <span
                className={task.completed ? 'completed' : ''}
                onClick={() => toggleTask(task.id, task.completed)}
              >
                {task.title}
              </span>

              <button onClick={() => deleteTask(task.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
