import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { TabsContent } from "./ui/tabs";

const API_BASE = "http://127.0.0.1:8000/k2";

type QueryFormState = {
  default_flag: number | null;
  sy_pnum: number | null;
  disc_year: number | null;
  rv_flag: number | null;
  ra: number | null;
  dec: number | null;
  glat: number | null;
  glon: number | null;
  elat: number | null;
  pl_nnotes: number | null;
};

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [k: string]: JsonValue };
type ResponseData = JsonValue | string;

function K2Content() {
  const [form, setForm] = useState<QueryFormState>({
    default_flag: 0,
    sy_pnum: 1,
    disc_year: 2016,
    rv_flag: 1,
    ra: 175.908033,
    dec: 6.563784,
    glat: 63.87857,
    glon: 261.7932,
    elat: 4.39767,
    pl_nnotes: 1,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ResponseData | null>(null);

  function updateField<K extends keyof QueryFormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function buildQueryURL(): string {
    const params = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        params.append(k, v.toString());
      }
    });
    const qs = params.toString();
    return qs ? `${API_BASE}?${qs}` : API_BASE;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = buildQueryURL();
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch(url, { method: "GET" });
      if (!res.ok) {
        throw new Error(`Request failed: ${res.status} ${res.statusText}`);
      }
      // Attempt to parse JSON; fallback to text if not JSON
      const contentType = res.headers.get("content-type") || "";
      let payload: ResponseData;
      if (contentType.includes("application/json")) {
        payload = await res.json();
      } else {
        payload = await res.text();
      }
      setData(payload);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unknown error");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm({
      default_flag: null,
      sy_pnum: null,
      disc_year: null,
      rv_flag: null,
      ra: null,
      dec: null,
      glat: null,
      glon: null,
      elat: null,
      pl_nnotes: null,
    });
    setData(null);
    setError(null);
  }

  return (
    <TabsContent value="k2" className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">K2 Query</h2>
        <p className="text-sm text-muted-foreground max-w-prose">
          Enter any subset of fields. Only non-empty values become query
          parameters in the GET request.
        </p>
      </div>

      <form onSubmit={handleSubmit} onReset={handleReset} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(form).map(([key, value]) => (
            <div className="flex flex-col gap-2" key={key}>
              <Label htmlFor={key}>{key}</Label>
              <Input
                id={key}
                value={value ?? ""}
                onChange={(e) =>
                  updateField(key as keyof QueryFormState, e.target.value)
                }
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? "Fetching..." : "Run Query"}
          </Button>
          <Button type="reset" variant="secondary" disabled={loading}>
            Reset
          </Button>
        </div>
      </form>

      {error && (
        <div className="text-sm text-red-600 border border-red-300 bg-red-50 p-3 rounded-md">
          Error: {error}
        </div>
      )}
      {loading && !error && (
        <div className="text-sm text-muted-foreground animate-pulse">
          Loading results...
        </div>
      )}
      {data !== null && !loading && !error && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Response</h3>
          <pre className="text-xs capitalize overflow-auto max-h-80 p-3 rounded-md border bg-muted/40">
            {(() => {
              try {
                if (
                  data !== null &&
                  typeof data === "object" &&
                  !Array.isArray(data)
                ) {
                  return Object.entries(data)
                    .map(([k, v]) => {
                      if (v === null) return `${k}: null`;
                      if (typeof v === "object")
                        return `${k}: ${JSON.stringify(v)}`;
                      return `${k.replace(/_/g, " ")}: ${String(v)}`;
                    })
                    .join("\n");
                }
                if (typeof data === "string") return data;
                return JSON.stringify(data, null, 2);
              } catch {
                return String(data);
              }
            })()}
          </pre>
        </div>
      )}
    </TabsContent>
  );
}

export default K2Content;
