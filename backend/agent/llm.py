from langchain.chat_models import init_chat_model

llm = init_chat_model(
    'ollama:gemma4:12b-mlx',
    # Email drafts are short; reserve enough tokens for valid JSON/schema output
    # while preventing runaway whitespace generation.
    num_predict=384,
    temperature=0,
    reasoning=False,
)
