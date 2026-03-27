import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageData } = await req.json();

    if (!openAIApiKey) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert menu analyzer. Extract menu items from the provided image and return them as a JSON array. Each item should have:
            - name: string (item name)
            - description: string (brief description, if available)
            - price: number (price in the smallest currency unit, e.g., cents/paise)
            - category: string (category like "Appetizers", "Main Course", "Beverages", etc.)
            
            If prices are in rupees (₹), convert to paise (multiply by 100).
            If prices are in dollars ($), convert to cents (multiply by 100).
            If no description is visible, create a brief one based on the item name.
            
            Return ONLY a valid JSON array, no other text.`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Please extract all menu items from this image:'
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageData
                }
              }
            ]
          }
        ],
        max_tokens: 4000
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const extractedText = data.choices[0].message.content;

    // Parse the JSON response
    let menuItems;
    try {
      menuItems = JSON.parse(extractedText);
    } catch (parseError) {
      console.error('Failed to parse JSON response:', extractedText);
      throw new Error('Failed to parse menu items from AI response');
    }

    return new Response(
      JSON.stringify({ menuItems }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in extract-menu-from-image function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to extract menu items' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});