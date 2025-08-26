from fastapi import FastAPI

app = FastAPI(title="Separate Project API")


@app.get("/health")
async def health() -> dict:
	return {"status": "ok"}