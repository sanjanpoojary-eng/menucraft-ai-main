import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PaymentRequest {
  action: string
  amount: number
  currency: string
  planName: string
  userId: string
}

interface PaymentVerification {
  action: string
  razorpay_payment_id: string
  razorpay_signature?: string
  razorpay_order_id?: string
  planName: string
  userId: string
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('=== Payment Function Called ===')
    console.log('Method:', req.method)
    console.log('URL:', req.url)

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    )

    const razorpayKeyId = 'rzp_test_NgwEwXk1hnhpL6'
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET')

    console.log('Razorpay Key ID:', razorpayKeyId)
    console.log('Razorpay Secret exists:', !!razorpayKeySecret)

    if (!razorpayKeySecret) {
      console.error('RAZORPAY_KEY_SECRET environment variable is not set')
      return new Response(
        JSON.stringify({
          error: 'Payment service not configured',
          details: 'RAZORPAY_KEY_SECRET environment variable is missing. Please configure it in Supabase Edge Functions settings.',
          success: false
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const url = new URL(req.url)
    const { method } = req
    const body = method === 'POST' ? await req.json() : null

    console.log('Request body:', JSON.stringify(body, null, 2))

    if (method === 'POST' && (body?.action === 'create-order' || body?.action === 'create-order-payment')) {
      // Create Razorpay order
      const { amount, currency, planName, userId, orderId }: any = body

      const orderData = {
        amount: Math.round(amount * 100), // Convert to paise and ensure integer
        currency: currency || 'INR',
        receipt: body?.action === 'create-order-payment' ? `order_${orderId}` : `sub_${Date.now()}_${userId}`,
        notes: {
          type: body?.action === 'create-order-payment' ? 'order' : 'subscription',
          plan: planName || 'Order Payment',
          user_id: userId,
          order_id: orderId
        }
      }

      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`${razorpayKeyId}:${razorpayKeySecret}`)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      if (!response.ok) {
        const errorData = await response.text()
        console.error('Razorpay API error:', response.status, errorData)
        throw new Error(`Razorpay API error: ${response.statusText}`)
      }

      const order = await response.json()
      console.log('Created Razorpay order:', order.id)

      return new Response(
        JSON.stringify({
          success: true,
          order,
          key_id: razorpayKeyId
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )

    } else if (method === 'POST' && (body?.action === 'verify-payment' || body?.action === 'verify-order-payment')) {
      // Verify payment and update subscription or order
      const { razorpay_payment_id, razorpay_signature, razorpay_order_id, userId, orderId, action }: any = body!

      // Verify payment with Razorpay
      const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
        headers: {
          'Authorization': `Basic ${btoa(`${razorpayKeyId}:${razorpayKeySecret}`)}`,
        }
      })

      if (!paymentResponse.ok) {
        throw new Error('Payment verification failed')
      }

      const payment = await paymentResponse.json()

      if (payment.status !== 'captured') {
        throw new Error('Payment not captured')
      }

      console.log('Payment verified:', razorpay_payment_id)

      if (action === 'verify-order-payment' || payment.notes?.order_id) {
        // Update order(s) in database
        const actualOrderId = orderId || payment.notes?.order_id
        const orderIds = actualOrderId.includes(',') ? actualOrderId.split(',') : [actualOrderId]

        const { error: updateError } = await supabaseClient
          .from('orders')
          .update({
            payment_status: 'paid',
            payment_id: razorpay_payment_id,
            payment_method: 'online',
            status: 'pending' // Move from pending_payment to pending for restaurant
          })
          .in('id', orderIds)

        if (updateError) {
          console.error('Order update error:', updateError)
          throw new Error('Failed to update order payment status')
        }

        return new Response(
          JSON.stringify({
            success: true,
            message: 'Payment verified and order updated',
            payment_id: razorpay_payment_id
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      } else {
        // Update user subscription in database
        const { error: updateError } = await supabaseClient
          .from('user_subscriptions')
          .upsert({
            user_id: userId,
            plan_name: body.planName?.toLowerCase() || 'basic',
            status: 'active',
            payment_id: razorpay_payment_id,
            amount: payment.amount / 100,
            currency: payment.currency,
            started_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
          })

        if (updateError) {
          console.error('Database update error:', updateError)
          throw new Error('Failed to update subscription')
        }

        console.log('Subscription updated for user:', userId)

        return new Response(
          JSON.stringify({
            success: true,
            message: 'Payment verified and subscription updated',
            payment_id: razorpay_payment_id
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('=== Payment Error ===')
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error')

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error',
        success: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})