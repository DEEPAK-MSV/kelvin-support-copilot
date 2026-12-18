const messages: Record<number, string> = {
  403: "This message cannot be analyzed.",
  429: "Too many requests. Try again in one minute.",
  502: "Analysis failed. Check the server key or quota and try again.",
  503: "AI is unavailable. Check the server configuration.",
};
export async function requestJson<T>(
  path: string,
  method: "GET" | "POST" = "GET",
): Promise<T> {
  let response: Response;
  try {
    response = await fetch("/api/" + path, {
      method,
      headers: { Accept: "application/json", "X-Kelvin": "review" },
      signal: AbortSignal.timeout(50000),
    });
  } catch (error) {
    throw new Error(
      error instanceof Error && error.name === "TimeoutError"
        ? "The request timed out. Please retry."
        : "Could not reach the local server. Check that it is running.",
    );
  }
  if (!response.ok)
    throw new Error(
      messages[response.status] ?? "Request failed. Please retry.",
    );
  try {
    return (await response.json()) as T;
  } catch {
    throw new Error("The server returned invalid JSON. Please retry.");
  }
}
