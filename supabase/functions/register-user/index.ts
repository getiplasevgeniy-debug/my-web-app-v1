import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const FIAT_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
const CRYPTO_CURRENCIES = ['BTC', 'ETH', 'USDT', 'USDC'];

const CARD_TYPES = ['visa', 'mastercard', 'maestro'] as const;
type CardType = typeof CARD_TYPES[number];

const CARD_PREFIX: Record<CardType, string> = {
  visa: '4',
  mastercard: '5',
  maestro: '6',
};

function generateCardNumber(cardType: CardType): string {
  const prefix = CARD_PREFIX[cardType];
  const firstGroup = prefix + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  const remaining = Array.from({ length: 3 }, () =>
    Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  );
  return [firstGroup, ...remaining].join(' ');
}

function pickCardType(): CardType {
  return CARD_TYPES[Math.floor(Math.random() * CARD_TYPES.length)];
}

function generateCVV(): string {
  return Math.floor(100 + Math.random() * 900).toString();
}

function generateExpiry(): { month: string; year: string } {
  const now = new Date();
  const year = (now.getFullYear() + 4).toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return { month, year };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { email, password, first_name, last_name, phone, date_of_birth, citizenship } = await req.json();

    if (!email || !password || !first_name || !last_name || !phone || !date_of_birth || !citizenship) {
      return new Response(JSON.stringify({ error: "All fields are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      return new Response(JSON.stringify({ error: authError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = authData.user.id;

    await adminClient.from("profiles").insert({
      id: userId,
      email,
      first_name,
      last_name,
      phone,
      date_of_birth,
      country: citizenship,
      account_status: "pending",
    });

    const fiatAccounts = FIAT_CURRENCIES.map(currency => ({
      user_id: userId, type: "fiat", currency, balance: 0,
    }));
    const cryptoAccounts = CRYPTO_CURRENCIES.map(currency => ({
      user_id: userId, type: "crypto", currency, balance: 0,
    }));
    await adminClient.from("accounts").insert([...fiatAccounts, ...cryptoAccounts]);

    const expiry = generateExpiry();
    const cardType = pickCardType();
    await adminClient.from("cards").insert({
      user_id: userId,
      card_number: generateCardNumber(cardType),
      card_type: cardType,
      expiry_month: expiry.month,
      expiry_year: expiry.year,
      cvv: generateCVV(),
    });

    return new Response(JSON.stringify({ success: true, userId }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
