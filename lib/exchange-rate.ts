const EXCHANGE_RATE_URL = "https://open.er-api.com/v6/latest/USD";
const FALLBACK_BDT_RATE = Number(process.env.BDT_FALLBACK_RATE) || 125;

export type UsdToBdtRate = {
    rate: number;
    updatedAt: string | null;
    source: "live" | "fallback";
};

export async function getUsdToBdtRate(): Promise<UsdToBdtRate> {
    try {
        const response = await fetch(EXCHANGE_RATE_URL, {
            next: { revalidate: 3600 },
        });

        if (!response.ok) {
            throw new Error(`Rate request failed with ${response.status}`);
        }

        const data = (await response.json()) as {
            rates?: { BDT?: unknown };
            time_last_update_utc?: string;
        };
        const rate = Number(data?.rates?.BDT);

        if (!Number.isFinite(rate) || rate <= 0) {
            throw new Error("Invalid BDT rate.");
        }

        return {
            rate,
            updatedAt: data.time_last_update_utc ?? null,
            source: "live",
        };
    } catch {
        return {
            rate: FALLBACK_BDT_RATE,
            updatedAt: null,
            source: "fallback",
        };
    }
}
