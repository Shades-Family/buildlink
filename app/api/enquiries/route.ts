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

	return NextResponse.json({ received: true }, { status: 201 });
}
