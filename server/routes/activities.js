import { Router } from 'express'
import { createClient } from '@supabase/supabase-js'
import { verifyToken } from '../middleware/auth.js'

const router = Router({ mergeParams: true })

function getAdminClient() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
}

router.use(verifyToken)

// GET /api/leads/:leadId/activities
router.get('/', async (req, res) => {
  const { data, error } = await getAdminClient()
    .from('activities')
    .select('*')
    .eq('lead_id', req.params.leadId)
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// POST /api/leads/:leadId/activities
router.post('/', async (req, res) => {
  const { type, notes, next_activity_type, next_activity_date, next_activity_notes } = req.body

  if (!type || !notes?.trim()) {
    return res.status(400).json({ error: 'type and notes are required' })
  }

  const { data, error } = await getAdminClient()
    .from('activities')
    .insert({
      lead_id: req.params.leadId,
      user_id: req.user.id,
      type,
      notes,
      next_activity_type: next_activity_type || null,
      next_activity_date: next_activity_date || null,
      next_activity_notes: next_activity_notes || null,
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

export default router
