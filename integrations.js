(function () {
  const config = window.BUDGET_TRACKER_CONFIG || {};

  function isLiveMode() {
    return config.environment === "production";
  }

  function providerSummary() {
    const auth = config.authProvider || "demo";
    const billing = config.billingProvider || "demo";
    return `${isLiveMode() ? "Live" : "Sandbox"} mode - auth: ${auth}, billing: ${billing}`;
  }

  function requireProvider(providerName, expectedProvider, feature) {
    if (providerName !== expectedProvider) {
      return;
    }

    throw new Error(`${feature} is marked live, but the native SDK integration still needs to be connected.`);
  }

  async function signIn(provider) {
    requireProvider(config.authProvider, "firebase", "Social sign in");

    return {
      user: {
        id: `${provider.toLowerCase()}-sandbox-user`,
        name: `${provider} Sandbox User`,
        provider,
      },
    };
  }

  async function purchase(plan) {
    requireProvider(config.billingProvider, "revenuecat", "Premium purchases");

    return {
      subscription: {
        tier: "premium",
        plan,
        source: "sandbox",
        activatedAt: new Date().toISOString(),
      },
    };
  }

  window.BudgetTrackerServices = {
    environmentLabel: providerSummary,
    signIn,
    purchase,
  };
})();
