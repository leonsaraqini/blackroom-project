import { Hono, type Context } from "hono";
import { Freemius } from "@freemius/sdk";
import { forwardMeta, type MetaBindings } from "./meta-proxy";

type Bindings = Env & MetaBindings & {
	ADMIN_WORKER: Fetcher;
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

app.get("/api/freemius/autoframe/sandbox", async (c) => {
 const required = ["FREEMIUS_AUTOFRAME_API_KEY", "FREEMIUS_AUTOFRAME_SECRET_KEY"] as const;
 if (required.some((key) => !c.env[key])) {
  return c.json({ error: "Kairos AutoFrame sandbox credentials are not configured" }, 503);
 }
 try {
  const freemius = new Freemius({
   productId: "45763",
   publicKey: "pk_734462f8b74999f6db9a198f68e1c",
   apiKey: c.env.FREEMIUS_AUTOFRAME_API_KEY,
   secretKey: c.env.FREEMIUS_AUTOFRAME_SECRET_KEY,
  });
  const sandbox = await freemius.checkout.getSandboxParams();
  return c.json({
   product_id: "45763",
   plan_id: "80590",
   public_key: "pk_734462f8b74999f6db9a198f68e1c",
   sandbox,
  }, 200, { "Cache-Control": "no-store" });
 } catch (error) {
  console.error("AutoFrame sandbox failure:", error instanceof Error ? error.message : "Unknown failure");
  return c.json({ error: "Unable to create Kairos AutoFrame sandbox options" }, 502);
 }
});

app.get("/api/freemius/captions/sandbox", async (c) => {
	if (!c.env.FREEMIUS_CAPTIONS_API_KEY || !c.env.FREEMIUS_CAPTIONS_SECRET_KEY) {
		return c.json({ error: "Kairos Captions sandbox credentials are not configured" }, 503);
	}
	try {
		const freemius = new Freemius({
			productId: "44550",
			publicKey: "pk_b5b7a4346efc334d807d427b17f59",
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
	const missing = required.filter((key) => !c.env[key]);

	if (missing.length > 0) {
		return c.json(
			{ error: `Missing Freemius configuration: ${missing.join(", ")}` },
			500,
		);
	}

	try {
		const freemius = new Freemius({
			productId: c.env.FREEMIUS_PRODUCT_ID,
			apiKey: c.env.FREEMIUS_API_KEY,
			secretKey: c.env.FREEMIUS_SECRET_KEY,
			publicKey: c.env.FREEMIUS_PUBLIC_KEY,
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

app.notFound((c) => c.json({ error: "Not found" }, 404));

export default app;
