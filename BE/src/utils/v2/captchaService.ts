export async function verifyCaptcha(token: string,ip: string): Promise<boolean> {
    // const expectedAction = "subscribe";
    const expectedHostnames = new Set(
      (process.env.TURNSTILE_HOSTNAMES ?? "")
        .split(",")
        .map((hostname) => hostname.trim())
        .filter(Boolean),
    );

    if (
      typeof token !== "string" ||
      token.length === 0 ||
      token.length > 2048 ||
      expectedHostnames.size === 0
    ) {
      return false;
    }

    let result;
    try {
      const r = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          signal: AbortSignal.timeout(10_000),
          body: new URLSearchParams({
            secret: process.env.TURNSTILE_SECRET!,
            response: token,
            remoteip: ip,
          }),
        },
      );
      if (!r.ok) throw new Error(`siteverify ${r.status}`);
      result = await r.json();
    } catch {
      return false;
    }
    if (
      !result.success ||
      !expectedHostnames.has(result.hostname)
    ) {
      return false;
    }
    return true;
  }