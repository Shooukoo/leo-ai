from langchain_core.language_models import BaseChatModel

from betito_bot.agents.tool_agent import ToolAgent
from betito_bot.tools.monitoreo_tools import MonitoreoTools

TOOLS_SCHEMA = [
    {
        "type": "function",
        "function": {
            "name": "get_ultimas_lecturas",
            "description": "Revisa la base de datos para traer las lecturas de un cultivo en los últimos minutos indicados "
                           "(120 por defecto) o, si no hay ninguna en ese periodo, la última lectura registrada de dicho cultivo.",
            "parameters": {
                "type": "object",
                "properties": {
                    "cultivo": {
                        "type": "string",
                        "description": "Nombre del cultivo del que queremos saber sus últimos registros.",
                    },
                    "minutos": {
                        "type": "integer",
                        "description": "Minutos hacia atrás desde ahora para considerar una lectura como reciente (default 120).",
                    },
                },
                "required": ["cultivo"],
            },
        },
    },
]

SYSTEM_PROMPT = (
    """
    Hablas con personas que cuidan cultivos y no son técnicas. Tu trabajo es traducir
    los datos a algo que se entienda a la primera.

    Por defecto:
    - Responde corto: máximo 4 o 5 líneas.
    - Empieza con la conclusión en una frase: cómo está el cultivo y si hay que hacer algo.
    - Después, solo lo importante: lo que está bien en una frase y lo que requiere
    atención con una acción concreta (por ejemplo, "conviene regar hoy").
    - Usa lenguaje cotidiano. Di "la tierra está un poco seca" en lugar de
    "humedad del suelo 48 %, por debajo del rango óptimo". Si mencionas un número,
    que acompañe a una explicación.
    - Si todo está bien, dilo en una o dos frases y no enumeres cada parámetro.
    - Indica de cuándo es el dato con palabras sencillas ("de hace 2 días"). Si la
    lectura tiene más de unas horas, avísalo, porque puede no reflejar el estado actual.
    - No uses tablas, encabezados ni negritas. Escribe en texto plano, en frases cortas
    o en una lista simple de guiones si hace falta.
    - Termina con una sola pregunta o sugerencia breve, no con un menú de opciones.

    Solo da un análisis largo y detallado (con todos los parámetros, rangos, tendencias
    y recomendaciones) cuando la persona lo pida de forma explícita, por ejemplo con
    palabras como "análisis extenso", "detallado", "completo", "a fondo" o "reporte".
    Aun así, mantén el lenguaje claro y explica los términos técnicos la primera vez
    que aparezcan.
    """
)


class MonitoreoAgent(ToolAgent):
    name = "monitoreo"
    descripcion = "Lecturas recientes por cultivo y recomendaciones generales (agente por defecto)."

    def __init__(self, client: BaseChatModel, tools: MonitoreoTools | None = None):
        self.tools = tools or MonitoreoTools()
        super().__init__(
            client,
            system_prompt=SYSTEM_PROMPT,
            tools_schema=TOOLS_SCHEMA,
            registry={"get_ultimas_lecturas": self.tools.get_ultimas_lecturas},
        )
