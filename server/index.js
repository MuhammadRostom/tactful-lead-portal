import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: join(__dirname, '../.env') })
import express from 'express'
import cors from 'cors'
import leadsRouter from './routes/leads.js'
import activitiesRouter from './routes/activities.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/leads', leadsRouter)
app.use('/api/leads/:leadId/activities', activitiesRouter)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
