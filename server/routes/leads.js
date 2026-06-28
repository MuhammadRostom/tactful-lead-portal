import { Router } from 'express'
import { createClient } from '@supabase/supabase-js'
import { verifyToken } from '../middleware/auth.js'
import { calculateScore, getRecommendedAction } from '../utils/scoreLeads.js'
import { sendSlackNotification } from '../utils/sendSlackNotification.js'

const router = Router()

function getAdminClient() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
}

router.use(verifyToken)

router.get('/', async (req, res) => {
  const { data, error } = await getAdminClient()
    .from('leads')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

router.get('/:id', async (req, res) => {
  const { data, error } = await getAdminClient()
    .from('leads')
    .select('*')
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .single()

  if (error) return res.status(404).json({ error: 'Lead not found' })
  res.json(data)
})

router.post('/', async (req, res) => {
  const leadData = req.body
  const { lead_score, lead_category } = calculateScore(leadData)
  const recommended_action = getRecommendedAction(lead_score, leadData)

  const { data, error } = await getAdminClient()
    .from('leads')
    .insert({ ...leadData, lead_score, lead_category, recommended_action, user_id: req.user.id })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  // Only notify Slack for Hot Leads
  if (lead_category === 'Hot Lead') {
    const sent = await sendSlackNotification(data)
    if (sent) {
      await getAdminClient()
        .from('leads')
        .update({ slack_notified: true })
        .eq('id', data.id)
    }
  }

  res.status(201).json(data)
})

router.put('/:id', async (req, res) => {
  const leadData = req.body

  // Recalculate score when lead data changes
  const { lead_score, lead_category } = calculateScore(leadData)
  const recommended_action = getRecommendedAction(lead_score, leadData)

  const { data, error } = await getAdminClient()
    .from('leads')
    .update({ ...leadData, lead_score, lead_category, recommended_action })
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body
  if (!status) return res.status(400).json({ error: 'status is required' })

  const { data, error } = await getAdminClient()
    .from('leads')
    .update({ status })
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

router.delete('/:id', async (req, res) => {
  const { error } = await getAdminClient()
    .from('leads')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)

  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
})

export default router
