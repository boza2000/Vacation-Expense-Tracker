import httpx

FRANKFURTER_BASE_URL = "https://api.frankfurter.dev/v1"


async def get_supported_currencies() -> dict:
    """Return dict of currency code -> name from Frankfurter."""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{FRANKFURTER_BASE_URL}/currencies")
        response.raise_for_status()
        return response.json()


async def get_exchange_rate(currency: str) -> float:
    """Fetch the exchange rate from *currency* to EUR using the Frankfurter API.

    Returns the rate as a float (e.g. 0.95 means 1 CHF = 0.95 EUR).
    If the currency is already EUR, returns 1.0.
    """
    if currency.upper() == "EUR":
        return 1.0

    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{FRANKFURTER_BASE_URL}/latest",
            params={"from": currency.upper(), "to": "EUR"},
        )
        response.raise_for_status()
        data = response.json()
        return float(data["rates"]["EUR"])
