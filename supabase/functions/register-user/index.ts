import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const FIAT_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
const CRYPTO_CURRENCIES = ['BTC', 'ETH', 'USDT', 'USDC', 'XDUSDT'];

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

function buildWelcomeEmail(firstName: string, email: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to ChainNord</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0f1e;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0f1e;padding:48px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#1a6bff,#0ea5e9);border-radius:12px;padding:12px 24px;">
                    <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px;">ChainNord</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color:#111827;border-radius:16px;overflow:hidden;border:1px solid #1f2937;">

              <!-- Blue top bar -->
              <div style="background:linear-gradient(135deg,#1a6bff,#0ea5e9);height:4px;"></div>

              <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 40px 32px;">

                <!-- Greeting -->
                <tr>
                  <td style="padding-bottom:24px;">
                    <h1 style="margin:0;color:#f9fafb;font-size:26px;font-weight:700;line-height:1.3;">
                      Welcome to ChainNord, ${firstName}!
                    </h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding-bottom:20px;">
                    <p style="margin:0;color:#9ca3af;font-size:16px;line-height:1.6;">
                      Your account has been successfully created. You now have access to a full suite of banking and digital asset management tools.
                    </p>
                  </td>
                </tr>

                <!-- Divider -->
                <tr>
                  <td style="padding:8px 0 24px;">
                    <div style="height:1px;background-color:#1f2937;"></div>
                  </td>
                </tr>

                <!-- What's next -->
                <tr>
                  <td style="padding-bottom:20px;">
                    <p style="margin:0 0 16px;color:#f9fafb;font-size:15px;font-weight:600;">What to do next:</p>
                    <table cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td style="padding:10px 0;vertical-align:top;">
                          <table cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="width:28px;vertical-align:top;">
                                <div style="width:20px;height:20px;background:linear-gradient(135deg,#1a6bff,#0ea5e9);border-radius:50%;text-align:center;line-height:20px;font-size:11px;color:#fff;font-weight:700;">1</div>
                              </td>
                              <td style="padding-left:12px;color:#d1d5db;font-size:14px;line-height:1.5;">
                                Complete your <strong style="color:#60a5fa;">identity verification (KYC)</strong> to unlock all features
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:10px 0;vertical-align:top;">
                          <table cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="width:28px;vertical-align:top;">
                                <div style="width:20px;height:20px;background:linear-gradient(135deg,#1a6bff,#0ea5e9);border-radius:50%;text-align:center;line-height:20px;font-size:11px;color:#fff;font-weight:700;">2</div>
                              </td>
                              <td style="padding-left:12px;color:#d1d5db;font-size:14px;line-height:1.5;">
                                Make your first <strong style="color:#60a5fa;">deposit</strong> to start using your accounts
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:10px 0;vertical-align:top;">
                          <table cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="width:28px;vertical-align:top;">
                                <div style="width:20px;height:20px;background:linear-gradient(135deg,#1a6bff,#0ea5e9);border-radius:50%;text-align:center;line-height:20px;font-size:11px;color:#fff;font-weight:700;">3</div>
                              </td>
                              <td style="padding-left:12px;color:#d1d5db;font-size:14px;line-height:1.5;">
                                Explore <strong style="color:#60a5fa;">crypto conversion</strong> and cross-border transfers
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Divider -->
                <tr>
                  <td style="padding:8px 0 24px;">
                    <div style="height:1px;background-color:#1f2937;"></div>
                  </td>
                </tr>

                <!-- Account info -->
                <tr>
                  <td style="padding-bottom:28px;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#1a2035;border-radius:10px;padding:16px 20px;">
                      <tr>
                        <td style="color:#9ca3af;font-size:13px;padding-bottom:6px;">Registered email</td>
                      </tr>
                      <tr>
                        <td style="color:#f9fafb;font-size:15px;font-weight:600;">${email}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- CTA Button -->
                <tr>
                  <td align="center" style="padding-bottom:8px;">
                    <a href="https://chainnord.com" style="display:inline-block;background:linear-gradient(135deg,#1a6bff,#0ea5e9);color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 40px;border-radius:8px;letter-spacing:0.3px;">
                      Go to Dashboard
                    </a>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:28px;">
              <p style="margin:0 0 6px;color:#4b5563;font-size:12px;">
                This email was sent to ${email} because you registered at ChainNord.
              </p>
              <p style="margin:0;color:#4b5563;font-size:12px;">
                &copy; 2026 ChainNord. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendWelcomeEmail(supabaseUrl: string, anonKey: string, to: string, firstName: string): Promise<void> {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${anonKey}`,
        "Apikey": anonKey,
      },
      body: JSON.stringify({
        to,
        subject: "Welcome to ChainNord — Your account is ready",
        html: buildWelcomeEmail(firstName, to),
      }),
    });
    if (!response.ok) {
      const err = await response.text();
      console.error("Welcome email failed:", err);
    }
  } catch (err) {
    console.error("Welcome email error:", err);
  }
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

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

    // Send welcome email in background — does not block registration response
    EdgeRuntime.waitUntil(sendWelcomeEmail(supabaseUrl, anonKey, email, first_name));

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
