
const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const normalizedApiUrl = rawApiUrl
  .trim()
  .replace(/\/+$/, "")
  .replace(/(?:\/api)+$/i, "");

export const API_BASE_URL = `${normalizedApiUrl}/api`;

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

type ApiError = {
  message?: string;
};

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("ollebe_csrf="));

  if (!cookie) return null;

  try {
    return decodeURIComponent(
      cookie.substring("ollebe_csrf=".length)
    );
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();

  const headers = new Headers(options.headers);

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);

  // Login does not require an existing CSRF token.
  const isLoginRequest =
    endpoint.replace(/\/+$/, "") === "/auth/login" &&
    method === "POST";

  if (isMutation && !isLoginRequest) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      throw new ApiRequestError(
        "Security token missing. Please login again or refresh the page.",
        403
      );
    }

    headers.set("X-CSRF-Token", csrfToken);
  }

  const url = `${API_BASE_URL}${
    endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  }`;

  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: "include",
    cache: "no-store",
    body:
      options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const errorData = data as ApiError | null;

    throw new ApiRequestError(
      errorData?.message || `Request failed (${response.status})`,
      response.status
    );
  }

  return data as T;
}
