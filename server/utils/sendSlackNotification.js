export async function sendSlackNotification(lead) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL
  if (!webhookUrl) {
    console.log('[Slack] SLACK_WEBHOOK_URL not set — skipping notification')
    return false
  }

  const message = buildSlackMessage(lead)

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    console.log(`[Slack] Notification sent for lead: ${lead.company_name}`)
    return true
  } catch (error) {
    console.error('[Slack] Failed to send notification:', error.message)
    return false
  }
}

function buildSlackMessage(lead) {
  return {
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '🔥 New Hot Lead — Action Required',
        },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Company:*\n${lead.company_name}` },
          { type: 'mrkdwn', text: `*Contact:*\n${lead.contact_name}` },
          { type: 'mrkdwn', text: `*Score:*\n${lead.lead_score} / 100` },
          { type: 'mrkdwn', text: `*Category:*\nHot Lead` },
        ],
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Pain Point:*\n${lead.pain_point}` },
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: `*Recommended Action:*\n${lead.recommended_action}` },
      },
      { type: 'divider' },
    ],
  }
}
