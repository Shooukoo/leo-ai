import asyncio
import threading

from langchain_core.utils.function_calling import convert_to_openai_tool
from langchain_mcp_adapters.client import MultiServerMCPClient
from langchain_mcp_adapters.tools import load_mcp_tools


class PuenteMCP:
    """Mantiene abierta una sesión MCP y expone sus tools como funciones síncronas."""

    def __init__(self, nombre: str, config: dict):
        self.loop = asyncio.new_event_loop()
        threading.Thread(target=self.loop.run_forever, daemon=True).start()
        self._nombre = nombre
        self._config = config
        self._run(self._abrir(), timeout=90)

    def _run(self, coro, timeout=60):
        return asyncio.run_coroutine_threadsafe(coro, self.loop).result(timeout)

    async def _abrir(self):
        self._client = MultiServerMCPClient({self._nombre: self._config})
        self._cm = self._client.session(self._nombre)
        session = await self._cm.__aenter__()
        self._tools = await load_mcp_tools(session)

    def schema(self) -> list[dict]:
        return [convert_to_openai_tool(t) for t in self._tools]

    def registry(self) -> dict:
        def envolver(tool):
            def f(**args):
                res = self._run(tool.ainvoke(args))
                return {"resultado": res if isinstance(res, (str, list, dict)) else str(res)}
            return f
        return {t.name: envolver(t) for t in self._tools}