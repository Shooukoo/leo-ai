import os
from betito_bot.agents.tool_agent import ToolAgent
from betito_bot.mcp.puente import PuenteMCP

SYSTEM_PROMPT = """Eres el encargado de la agenda del macrotúnel. Hablas en español sencillo.
Tu trabajo: agendar, consultar, mover o cancelar tareas del cultivo (riego, cosecha,
fertilización, fumigación...) en Google Calendar.
Reglas:
- Llama primero a get-current-time para resolver 'mañana', 'el viernes', etc. Zona: America/Mexico_City.
- Si falta el día, la hora o el cultivo, pregunta antes de crear nada.
- Pon en el título el tipo de tarea y el cultivo, por ejemplo 'Riego - Sandía'.
- Al terminar, confirma en una frase: qué, cuándo y para qué cultivo.
- Para modificar o cancelar, primero busca el evento; nunca inventes ids."""


class CalendarioAgent(ToolAgent):
    name = "calendario"
    descripcion = ("agenda del cultivo en Google Calendar: crea, consulta, mueve o cancela "
                   "tareas como riego, cosecha, fertilización o fumigación")

    def __init__(self, client, model=None):
        self.puente = PuenteMCP("calendar", {
            "transport": "stdio",
            "command": "npx",
            "args": ["-y", "@cocal/google-calendar-mcp"],
            "env": {
                "PATH": os.environ["PATH"],
                "GOOGLE_OAUTH_CREDENTIALS": "/secrets/credentials.json",
                "GOOGLE_CALENDAR_MCP_TOKEN_PATH": "/secrets/calendar-tokens.json",
                "ENABLED_TOOLS": "list-events,search-events,create-event,update-event,delete-event,get-current-time",
            },
        })
        super().__init__(client, SYSTEM_PROMPT, self.puente.schema(),
                         self.puente.registry(), model=model)