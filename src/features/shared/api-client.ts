type JsonValue = Record<string, unknown> | unknown[] | string | number | boolean | null;

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: JsonValue;
};

async function request<T>(input: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(input, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: { message?: string } }
      | null;
    throw new Error(payload?.error?.message ?? `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(input: string, options?: RequestOptions) => request<T>(input, { ...options, method: "GET" }),
  patch: <T>(input: string, body?: JsonValue, options?: RequestOptions) =>
    request<T>(input, { ...options, body, method: "PATCH" }),
  post: <T>(input: string, body?: JsonValue, options?: RequestOptions) =>
    request<T>(input, { ...options, body, method: "POST" }),
};
