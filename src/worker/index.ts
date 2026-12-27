import { Hono, type Context } from "hono";
import { Freemius } from "@freemius/sdk";
import { forwardMeta, isMetaPath, type MetaBindings } from "./meta-proxy";

type Bindings = Env & MetaBindings & {
	ASSETS: Fetcher;
	ADMIN_WORKER: Fetcher;
	FREEMIUS_CAPTIONS_PRODUCT_ID: string;
	FREEMIUS_CAPTIONS_PLAN_ID: string;
	FREEMIUS_CAPTIONS_PUBLIC_KEY: string;
	FREEMIUS_AUTOFRAME_PRODUCT_ID: string;
	FREEMIUS_AUTOFRAME_PLAN_ID: string;
	FREEMIUS_AUTOFRAME_PUBLIC_KEY: string;
	FREEMIUS_EXPRESS_PRODUCT_ID: string;
	FREEMIUS_EXPRESS_PLAN_ID: string;
	FREEMIUS_EXPRESS_PREMIUM_PLAN_ID: string;
	FREEMIUS_EXPRESS_BUSINESS_PLAN_ID: string;
	FREEMIUS_EXPRESS_PUBLIC_KEY: string;
	FREEMIUS_EXPRESS_API_KEY: string;
	FREEMIUS_EXPRESS_SECRET_KEY: string;
	FREEMIUS_PODCAST_DIRECTOR_PRODUCT_ID: string;
	FREEMIUS_PODCAST_DIRECTOR_PLAN_ID: string;
	FREEMIUS_PODCAST_DIRECTOR_PUBLIC_KEY: string;
	FREEMIUS_PODCAST_DIRECTOR_API_KEY: string;
	FREEMIUS_PODCAST_DIRECTOR_SECRET_KEY: string;

	FREEMIUS_PRODUCT_ID: string;
	FREEMIUS_API_KEY: string;
	FREEMIUS_SECRET_KEY: string;
	FREEMIUS_PUBLIC_KEY: string;
	FREEMIUS_AUTOFRAME_API_KEY: string;
	FREEMIUS_AUTOFRAME_SECRET_KEY: string;
	FREEMIUS_CAPTIONS_API_KEY: string;
	FREEMIUS_CAPTIONS_SECRET_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", async (c, next) => {
	const url = new URL(c.req.url);
	// /meta is intentionally hosted on the apex for its origin and session checks.
	if (url.hostname === "blackroomprod.com" && !isMetaPath(url.pathname)) {
		url.protocol = "https:";
		url.hostname = "www.blackroomprod.com";
		return Response.redirect(url.toString(), 301);
	}
	await next();
});

app.all("/meta", (c) => forwardMeta(c.req.raw, c.env));
app.all("/meta/*", (c) => forwardMeta(c.req.raw, c.env));

// Release configuration: update these four fields when publishing a new build.
const kairosExpressRelease = {
	latestVersion: "1.0.2",
	downloadUrl:
		"https://downloads.blackroomprod.com/kairos-express/1.0.2/KairosExpress-Windows.exe",
	changelog: [
		"Kairos Express version 1.0.2 is now available.",
		"Bug fixes and improvements.",
	],
	releaseDate: "2026-07-07",
};

const noCacheHeaders = {
	"Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
	Pragma: "no-cache",
	Expires: "0",
	"Access-Control-Allow-Origin": "*",
};

app.get("/kairos-express/latest-version", (c) =>
	c.json(
		{
			product: "kairos-express",
			latestVersion: kairosExpressRelease.latestVersion,
			platforms: {
				windows: {
					downloadUrl: kairosExpressRelease.downloadUrl,
					fileName: "KairosExpress-Windows.exe",
				},
			},
			changelog: kairosExpressRelease.changelog,
			releaseDate: kairosExpressRelease.releaseDate,
			forceUpdate: false,
		},
		200,
		noCacheHeaders,
	),
);

app.get("/api/freemius/podcast-director/config", (c) => {
 const product_id = c.env.FREEMIUS_PODCAST_DIRECTOR_PRODUCT_ID;
 const plan_id = c.env.FREEMIUS_PODCAST_DIRECTOR_PLAN_ID;
 const public_key = c.env.FREEMIUS_PODCAST_DIRECTOR_PUBLIC_KEY;
 if (!product_id || !plan_id || !public_key) return c.json({ error: "Kairos Podcast Director checkout configuration is missing" }, 503);
 return c.json({ product_id, plan_id, public_key }, 200, { "Cache-Control": "no-store" });
});

app.get("/api/freemius/autoframe/config", (c) => {
 const product_id = c.env.FREEMIUS_AUTOFRAME_PRODUCT_ID;
 const plan_id = c.env.FREEMIUS_AUTOFRAME_PLAN_ID;
 const public_key = c.env.FREEMIUS_AUTOFRAME_PUBLIC_KEY;
 if (!product_id || !plan_id || !public_key) return c.json({ error: "Kairos AutoFrame checkout configuration is missing" }, 503);
 return c.json({ product_id, plan_id, public_key }, 200, { "Cache-Control": "no-store" });
});

app.get("/api/freemius/express/config", (c) => {
 const product_id = c.env.FREEMIUS_EXPRESS_PRODUCT_ID || c.env.FREEMIUS_PRODUCT_ID;
 const public_key = c.env.FREEMIUS_EXPRESS_PUBLIC_KEY || c.env.FREEMIUS_PUBLIC_KEY;
 const plans = { "53399": c.env.FREEMIUS_EXPRESS_PLAN_ID, "53400": c.env.FREEMIUS_EXPRESS_PREMIUM_PLAN_ID, "53401": c.env.FREEMIUS_EXPRESS_BUSINESS_PLAN_ID };
 if (!product_id || !public_key || Object.values(plans).some((plan) => !plan)) return c.json({ error: "Kairos Express checkout configuration is missing" }, 503);
 return c.json({ product_id, public_key, plans }, 200, { "Cache-Control": "no-store" });
});

app.get("/api/freemius/captions/config", (c) => {
 if (!c.env.FREEMIUS_CAPTIONS_PRODUCT_ID || !c.env.FREEMIUS_CAPTIONS_PLAN_ID || !c.env.FREEMIUS_CAPTIONS_PUBLIC_KEY) {
  return c.json({ error: "Kairos Captions checkout configuration is missing" }, 503);
 }
 return c.json({ product_id: c.env.FREEMIUS_CAPTIONS_PRODUCT_ID, plan_id: c.env.FREEMIUS_CAPTIONS_PLAN_ID, public_key: c.env.FREEMIUS_CAPTIONS_PUBLIC_KEY }, 200, { "Cache-Control": "no-store" });
});

app.get("/api/freemius/captions/sandbox", async (c) => {
	if (!c.env.FREEMIUS_CAPTIONS_API_KEY || !c.env.FREEMIUS_CAPTIONS_SECRET_KEY) {
		return c.json({ error: "Kairos Captions sandbox credentials are not configured" }, 503);
	}
	try {
		const freemius = new Freemius({
			productId: c.env.FREEMIUS_CAPTIONS_PRODUCT_ID,
			publicKey: c.env.FREEMIUS_CAPTIONS_PUBLIC_KEY,
			apiKey: c.env.FREEMIUS_CAPTIONS_API_KEY,
			secretKey: c.env.FREEMIUS_CAPTIONS_SECRET_KEY,
		});
		const sandboxParams = await freemius.checkout.getSandboxParams();
		return c.json(sandboxParams, 200, { "Cache-Control": "no-store" });
	} catch {
		return c.json({ error: "Unable to create Kairos Captions sandbox options" }, 502);
	}
});

app.get("/api/freemius/sandbox", async (c) => {
	const required = [
		"FREEMIUS_PRODUCT_ID",
		"FREEMIUS_API_KEY",
		"FREEMIUS_SECRET_KEY",
		"FREEMIUS_PUBLIC_KEY",
	] as const;
	const missing = required.filter((key) => !c.env[key] && !c.env[key.replace("FREEMIUS_", "FREEMIUS_EXPRESS_") as keyof Bindings]);

	if (missing.length > 0) {
		return c.json(
			{ error: `Missing Freemius configuration: ${missing.join(", ")}` },
			500,
		);
	}

	try {
		const freemius = new Freemius({
			productId: (c.env.FREEMIUS_EXPRESS_PRODUCT_ID || c.env.FREEMIUS_PRODUCT_ID),
			apiKey: (c.env.FREEMIUS_EXPRESS_API_KEY || c.env.FREEMIUS_API_KEY),
			secretKey: (c.env.FREEMIUS_EXPRESS_SECRET_KEY || c.env.FREEMIUS_SECRET_KEY),
			publicKey: (c.env.FREEMIUS_EXPRESS_PUBLIC_KEY || c.env.FREEMIUS_PUBLIC_KEY),
		});
		const sandboxParams = await freemius.checkout.getSandboxParams();

		return c.json(sandboxParams, 200, {
			"Cache-Control": "no-store",
		});
	} catch (error) {
		console.error("Freemius sandbox request failed", error);
		return c.json({ error: "Unable to create Freemius sandbox options" }, 502);
	}
});

const forwardAdmin = (c: Context<{ Bindings: Bindings }>) => {
	const upstreamUrl = new URL(c.req.url);
	upstreamUrl.pathname =
		upstreamUrl.pathname.replace(/^\/admin(?=\/|$)/, "") || "/";

	return c.env.ADMIN_WORKER.fetch(new Request(upstreamUrl, c.req.raw));
};

app.all("/admin", forwardAdmin);
app.all("/admin/*", forwardAdmin);

app.get("/api/", (c) => c.json({ name: "Cloudflare" }));

app.notFound((c) => {
	if (c.req.path.startsWith("/api/") || c.req.path.startsWith("/kairos-express/")) {
		return c.json({ error: "Not found" }, 404);
	}
	return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
