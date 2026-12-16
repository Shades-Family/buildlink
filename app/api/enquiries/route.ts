import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Enquiry = {
	name: string;
	company: string | null;
	email: string;
	phone: string | null;
	service: string;
	details: string;
	website: string;
};

function isText(value: unknown): value is string {
	return typeof value === "string";
}

async function sendEnquiryEmails(enquiry: Enquiry) {
	const apiKey = process.env.RESEND_API_KEY;
	const from = process.env.RESEND_FROM_EMAIL;
	const recipient = process.env.ENQUIRY_NOTIFICATION_EMAIL;
	if (!apiKey || !from) {
		console.warn("Enquiry emails are not configured; set RESEND_API_KEY and RESEND_FROM_EMAIL.");
		return;
	}

	const headers = {
		Authorization: `Bearer ${apiKey}`,
		"Content-Type": "application/json",
	};
	const notification = recipient
		? fetch("https://api.resend.com/emails", {
				method: "POST",
				headers,
				signal: AbortSignal.timeout(8_000),
				body: JSON.stringify({
					from,
					to: [recipient],
					reply_to: enquiry.email,
					subject: `New project enquiry from ${enquiry.name}`,
					text: [
						`Name: ${enquiry.name}`,
						`Company: ${enquiry.company ?? "Not provided"}`,
						`Email: ${enquiry.email}`,
						`Phone: ${enquiry.phone ?? "Not provided"}`,
						`Service: ${enquiry.service}`,
						"",
						"Project requirements:",
						enquiry.details,
					].join("\n"),
				}),
			})
		: Promise.resolve(null);
	const confirmation = fetch("https://api.resend.com/emails", {
		method: "POST",
		headers,
		signal: AbortSignal.timeout(8_000),
		body: JSON.stringify({
			from,
			to: [enquiry.email],
			subject: "We received your project enquiry",
			text: [
				`Hi ${enquiry.name},`,
				"",
				"Thanks for contacting BuildLink Solutions. We have received your project enquiry and will be in touch soon.",
				"",
				"Regards,",
				"BuildLink Solutions Limited",
			].join("\n"),
		}),
	});

	const results = await Promise.allSettled([notification, confirmation]);
	for (const [index, result] of results.entries()) {
		const emailType = index === 0 ? "team notification" : "customer confirmation";
		if (result.status === "rejected") {
			console.error(`Unable to send the ${emailType}.`, result.reason);
		} else if (result.value && !result.value.ok) {
			const responseBody: unknown = await result.value.json().catch(() => null);
			const errorDetails =
				responseBody && typeof responseBody === "object"
					? responseBody as { name?: unknown; message?: unknown; statusCode?: unknown }
					: null;
			console.error(`Resend rejected the ${emailType}.`, {
				status: result.value.status,
				name: typeof errorDetails?.name === "string" ? errorDetails.name : undefined,
				message: typeof errorDetails?.message === "string" ? errorDetails.message : undefined,
				statusCode: typeof errorDetails?.statusCode === "number" ? errorDetails.statusCode : undefined,
			});
		}
	}
}

export async function POST(request: Request) {
	const contentLength = Number(request.headers.get("content-length") ?? 0);
	if (contentLength > 12_000) {
		return NextResponse.json({ error: "Request is too large." }, { status: 413 });
	}

	let body: Record<string, unknown>;
	try {
		const parsed: unknown = await request.json();
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
		body = parsed as Record<string, unknown>;
	} catch {
		return NextResponse.json({ error: "Invalid request." }, { status: 400 });
	}

	const enquiry: Enquiry = {
		name: isText(body.name) ? body.name.trim() : "",
		company: isText(body.company) && body.company.trim() ? body.company.trim() : null,
		email: isText(body.email) ? body.email.trim().toLowerCase() : "",
		phone: isText(body.phone) && body.phone.trim() ? body.phone.trim() : null,
		service: isText(body.service) ? body.service : "",
		details: isText(body.details) ? body.details.trim() : "",
		website: isText(body.website) ? body.website.trim() : "",
	};

	if (enquiry.website) return NextResponse.json({ received: true });
	if (
		!enquiry.name || enquiry.name.length > 120 ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) || enquiry.email.length > 180 ||
		(enquiry.company?.length ?? 0) > 150 || (enquiry.phone?.length ?? 0) > 60 ||
		!enquiry.service || enquiry.service.length > 100 || !enquiry.details || enquiry.details.length > 3000
	) {
		return NextResponse.json({ error: "Please check the enquiry details and try again." }, { status: 400 });
	}

	const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
	const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
	if (!supabaseUrl || !anonKey) {
		return NextResponse.json({ error: "Enquiry service is not configured." }, { status: 503 });
	}

	const supabase = createClient(supabaseUrl, anonKey, {
		auth: { autoRefreshToken: false, persistSession: false },
	});
	const { error } = await supabase.from("enquiries").insert({
		name: enquiry.name,
		company: enquiry.company,
		email: enquiry.email,
		phone: enquiry.phone,
		service: enquiry.service,
		details: enquiry.details,
	});

	if (error) {
		console.error("Unable to store an enquiry in Supabase.", error.code);
		return NextResponse.json({ error: "Enquiry could not be submitted." }, { status: 500 });
	}

	await sendEnquiryEmails(enquiry);

	return NextResponse.json({ received: true }, { status: 201 });
}
