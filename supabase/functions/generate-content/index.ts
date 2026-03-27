
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { type, prompt, restaurantId } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    // Log the generation request
    await supabaseClient
      .from('ai_generation_logs')
      .insert({
        restaurant_id: restaurantId,
        type,
        prompt,
        status: 'pending'
      });

    const GEMINI_API_KEY = "AIzaSyAPlrPwNCLm9dkguZ7fJ3PVM-h1RZpSXpc";
    
    let systemPrompt = "";
    if (type === 'landing_page') {
      systemPrompt = "You are a creative web designer specializing in restaurant websites. Generate compelling, modern content for a restaurant landing page. Return a JSON object with: title, description, heroText, sections (array of {title, content}), and suggestedColors (primary, secondary). Keep content engaging and appetizing.";
    } else if (type === 'menu_items') {
      systemPrompt = "You are a culinary expert. Generate menu items with names, descriptions, and suggested prices in INR. Return a JSON array of {name, description, price, category}.";
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\nUser request: ${prompt}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        }
      })
    });

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    let parsedResponse;
    try {
      // Extract JSON from the response
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      parsedResponse = jsonMatch ? JSON.parse(jsonMatch[0]) : { content: generatedText };
    } catch (e) {
      parsedResponse = { content: generatedText };
    }

    // Update the log with the response
    await supabaseClient
      .from('ai_generation_logs')
      .update({
        response: parsedResponse,
        status: 'completed'
      })
      .eq('restaurant_id', restaurantId)
      .eq('type', type)
      .eq('status', 'pending');

    return new Response(
      JSON.stringify({ success: true, data: parsedResponse }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
